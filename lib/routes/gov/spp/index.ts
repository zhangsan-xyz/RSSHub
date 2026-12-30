import type { CheerioAPI } from 'cheerio';
import { load } from 'cheerio';
import type { Context } from 'hono';
import pMap from 'p-map';

import InvalidParameterError from '@/errors/types/invalid-parameter';
import type { Route } from '@/types';
import cache from '@/utils/cache';
import ofetch from '@/utils/ofetch';
import { getRouteLimit } from '@/utils/route-limit';
import { parseDate } from '@/utils/time';

export const route: Route = {
    path: '/:category',
    categories: ['government'],
    example: '/gov/spp/zgjdxal',
    parameters: { category: '官网 /spp/ 与 /index.shtml 之间的单级栏目代码，如 gjybs' },
    name: '通用栏目',
    maintainers: ['zhangsan-xyz'],
    handler,
    features: { requirePuppeteer: false, supportRadar: true },
    description: `适用于官网 \`/spp/:category/index.shtml\` 下的文章和图片列表。只读取首页，按年份分组时只取当前选中的年份。每篇文章对应一条订阅记录，同一批次中的案例不拆分。不适用于专题、外站链接或多级栏目。

| 栏目                                                        | 路由               |
| ----------------------------------------------------------- | ------------------ |
| [典型案例](https://www.spp.gov.cn/spp/zgjdxal/index.shtml)  | \`/gov/spp/zgjdxal\` |
| [指导性案例](https://www.spp.gov.cn/spp/jczdal/index.shtml) | \`/gov/spp/jczdal\`  |
| [最高检新闻](https://www.spp.gov.cn/spp/gjybs/index.shtml)  | \`/gov/spp/gjybs\`   |
| [网上发布厅](https://www.spp.gov.cn/spp/wsfbt/index.shtml)  | \`/gov/spp/wsfbt\`   |
| [地方动态](https://www.spp.gov.cn/spp/dfjcdt/index.shtml)   | \`/gov/spp/dfjcdt\`  |
| [通知公告](https://www.spp.gov.cn/spp/tzgg1/index.shtml)    | \`/gov/spp/tzgg1\`   |
| [法律规章](https://www.spp.gov.cn/spp/flfg/index.shtml)     | \`/gov/spp/flfg\`    |
| [权威发布](https://www.spp.gov.cn/spp/qwfb/index.shtml)     | \`/gov/spp/qwfb\`    |
| [图片](https://www.spp.gov.cn/spp/tpxw/index.shtml)         | \`/gov/spp/tpxw\`    |`,
    radar: [{ source: ['www.spp.gov.cn/spp/:category/index.shtml'], target: '/:category' }],
};

function articleDate(text: string) {
    const match = /(\d{4})[-年](\d{1,2})[-月](\d{1,2})/.exec(text);
    return match ? `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}` : undefined;
}

function selectArticle($: CheerioAPI, link: string, title: string) {
    const body = $('#fontzoom');
    body.find('script, style').remove();
    // Conference pages mark each article with one or more headings followed by a date.
    const sections = body.find('h2 + .time');
    if (sections.length === 0) {
        return body;
    }
    if (sections.length === 1) {
        sections.prevUntil(':not(h2)').remove();
        sections.remove();
        return body;
    }

    // A link may omit the page number or point to a different article.
    const expected = title.replaceAll(/\s/g, '');
    let section = sections
        .filter((_, element) => {
            const headings = $(element).prevUntil(':not(h2)').toArray().toReversed();
            return $(headings).text().replaceAll(/\s/g, '') === expected;
        })
        .first();
    const fragment = new URL(link).hash;
    if (!section.length && /^#[1-9]\d*$/.test(fragment)) {
        section = sections.eq(Number(fragment.slice(1)) - 1);
    }
    if (!section.length) {
        throw new Error(`Could not locate the listed article on the conference page: ${link}`);
    }
    const content = section.nextUntil('h2');
    return body.empty().append(content);
}

function getArticle(category: string, link: string, title: string) {
    return cache.tryGet(`spp:${category}:${link}`, async () => {
        const response = await ofetch(link, { redirect: 'error' });
        const $ = load(response);
        const body = selectArticle($, link, title);
        if (!/\S/.test(body.text()) && !body.find('img[src], video[src], audio[src], source[src], iframe[src]').length) {
            throw new Error(`Article content was not found: ${link}`);
        }
        const metadata = $('.detail_extend1').text();
        const [byline, source] = metadata.split(/来源[：:]/, 2);
        return {
            description: body.html(),
            author: byline.split(/作者[：:]/, 2)[1]?.trim() || source?.trim(),
            date: articleDate(metadata),
        };
    });
}

async function handler(ctx: Context) {
    const category = ctx.req.param('category');
    if (!category || !/^[a-z][a-z0-9_]{0,63}$/.test(category)) {
        throw new InvalidParameterError('Use a single SPP column code, e.g. /gov/spp/gjybs.');
    }
    const link = `https://www.spp.gov.cn/spp/${category}/index.shtml`;
    const response = await ofetch(link, { redirect: 'error' });
    const $ = load(response);
    const column = $('title').text().split('_', 1)[0];
    const entries = $('.commonList_con > ul:not(.ul_list), .commonList_con > ul.ul_list.active, .list_photo > dl')
        .find('li > a[href], dd > a[href]')
        .toArray()
        .map((element) => {
            const anchor = $(element);
            const url = new URL(anchor.attr('href')!, link);
            if (url.origin !== 'https://www.spp.gov.cn' || url.username || url.password) {
                throw new Error(`Unexpected SPP article URL: ${url.href}`);
            }
            return {
                title: anchor.find('.title').text() || anchor.text(),
                link: url.href,
                date: articleDate(anchor.find('.data').text() || anchor.siblings('span').text()),
            };
        });
    if (ctx.req.query('sorted') !== 'false') {
        entries.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
    }
    const item = await pMap(
        entries.slice(0, getRouteLimit(ctx)),
        async ({ title, link: url, date }) => {
            const detail = await getArticle(category, url, title);
            const published = date || detail.date;
            return {
                title,
                link: url,
                guid: url,
                id: url,
                pubDate: published ? parseDate(published, 8) : undefined,
                author: detail.author,
                description: detail.description,
            };
        },
        { concurrency: 3 }
    );
    return { title: `最高人民检察院 - ${column}`, link, item };
}

import type { PageLoad } from './$types';
import { getPosts, getGraphData } from '$lib/utils/blog';

export const load: PageLoad = async () => {
    const posts = await getPosts();
    const graphData = await getGraphData();
    return { posts, graphData };
};

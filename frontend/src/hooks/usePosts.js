import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  addCommentApi,
  createPostApi,
  getFeedApi,
  likePostApi,
  unlikePostApi,
} from '../api/posts.api.js';

export const POSTS_QUERY_KEY = ['posts'];

const mapPostsInPages = (data, updater) => {
  if (!data?.pages) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      posts: (page.posts || []).map(updater),
    })),
  };
};

const replacePostInCache = (queryClient, serverPost) => {
  if (!serverPost?.id) return;
  queryClient.setQueryData(POSTS_QUERY_KEY, (old) =>
    mapPostsInPages(old, (post) => (post.id === serverPost.id ? serverPost : post))
  );
};

export const usePublicFeed = () =>
  useInfiniteQuery({
    queryKey: POSTS_QUERY_KEY,
    queryFn: ({ pageParam = 1 }) => getFeedApi({ page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage?.pagination?.hasMore ? lastPage.pagination.page + 1 : undefined,
  });

export const useCreatePostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPostApi,
    onSuccess: (newPost) => {
      queryClient.setQueryData(POSTS_QUERY_KEY, (old) => {
        if (!old?.pages?.length) return old;
        const firstPage = old.pages[0];
        const exists = (firstPage.posts || []).some((item) => item.id === newPost.id);
        const updatedFirstPage = {
          ...firstPage,
          posts: exists ? firstPage.posts : [newPost, ...(firstPage.posts || [])],
          pagination: {
            ...firstPage.pagination,
            total: (firstPage.pagination?.total || 0) + (exists ? 0 : 1),
          },
        };
        return {
          ...old,
          pages: [updatedFirstPage, ...old.pages.slice(1)],
        };
      });
      queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEY });
    },
  });
};

export const useToggleLikeMutation = (currentUser) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, isLiked }) =>
      isLiked ? unlikePostApi(postId) : likePostApi(postId),
    onMutate: async ({ postId, isLiked }) => {
      await queryClient.cancelQueries({ queryKey: POSTS_QUERY_KEY });
      const previousData = queryClient.getQueryData(POSTS_QUERY_KEY);

      if (currentUser?.id) {
        queryClient.setQueryData(POSTS_QUERY_KEY, (old) =>
          mapPostsInPages(old, (post) => {
            if (post.id !== postId) return post;

            const existingLikes = post.likes || [];
            const alreadyLiked = existingLikes.some(
              (like) => String(like.userId) === String(currentUser.id)
            );

            let nextLikes = existingLikes;
            if (isLiked && alreadyLiked) {
              nextLikes = existingLikes.filter(
                (like) => String(like.userId) !== String(currentUser.id)
              );
            } else if (!isLiked && !alreadyLiked) {
              nextLikes = [
                ...existingLikes,
                {
                  userId: currentUser.id,
                  username: currentUser.username,
                  createdAt: new Date().toISOString(),
                },
              ];
            }

            return {
              ...post,
              likes: nextLikes,
              likesCount: nextLikes.length,
            };
          })
        );
      }

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(POSTS_QUERY_KEY, context.previousData);
      }
    },
    onSuccess: (serverPost) => {
      replacePostInCache(queryClient, serverPost);
    },
  });
};

export const useAddCommentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addCommentApi,
    onSuccess: (result) => {
      if (result?.post) {
        replacePostInCache(queryClient, result.post);
      }
    },
  });
};

import { baseApi } from './baseApi';

export const ideasApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getIdeas: b.query({
      query: (params = {}) => ({ url: 'ideas', params }),
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Idea', id })), { type: 'Idea', id: 'LIST' }]
          : [{ type: 'Idea', id: 'LIST' }],
    }),
    getIdea: b.query({
      query: (id) => `ideas/${id}`,
      providesTags: (_, __, id) => [{ type: 'Idea', id }],
    }),
    createIdea: b.mutation({
      query: (body) => ({ url: 'ideas', method: 'POST', body }),
      invalidatesTags: [{ type: 'Idea', id: 'LIST' }],
    }),
    updateIdea: b.mutation({
      query: ({ id, ...body }) => ({ url: `ideas/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Idea', id }, { type: 'Idea', id: 'LIST' }],
    }),
    deleteIdea: b.mutation({
      query: (id) => ({ url: `ideas/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Idea', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetIdeasQuery,
  useGetIdeaQuery,
  useCreateIdeaMutation,
  useUpdateIdeaMutation,
  useDeleteIdeaMutation,
} = ideasApi;
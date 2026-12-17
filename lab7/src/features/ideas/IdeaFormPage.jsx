import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { ideaSchema } from './ideaSchema';
import {
  useCreateIdeaMutation,
  useUpdateIdeaMutation,
  useGetIdeaQuery,
} from '../../api/ideasApi';
import Spinner from '../../components/Spinner';

export default function IdeaFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: idea, isLoading } = useGetIdeaQuery(id, { skip: !isEdit });
  const [createIdea, { isLoading: creating }] = useCreateIdeaMutation();
  const [updateIdea, { isLoading: updating }] = useUpdateIdeaMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ideaSchema),
    defaultValues: { title: '', status: 'new', tags: '' },
  });

  useEffect(() => {
    if (idea) {
      reset({
        title: idea.title || '',
        status: idea.status || 'new',
        tags: (idea.tags || []).join(', '),
      });
    }
  }, [idea, reset]);

  const onSubmit = async (values) => {
    const payload = {
      title: values.title,
      status: values.status,
      tags: values.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (isEdit) await updateIdea({ id, ...payload }).unwrap();
      else await createIdea(payload).unwrap();
      navigate('/');
    } catch (e) {
      console.error(e);
    }
  };

  if (isEdit && isLoading) return <Spinner />;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="idea-form" noValidate>
      <h1>{isEdit ? 'Редактировать идею' : 'Новая идея'}</h1>

      <label>
        Название
        <input {...register('title')} placeholder="Коротко о сути" maxLength={100} />
        {errors.title && <span className="error">{errors.title.message}</span>}
      </label>

      <label>
        Статус
        <select {...register('status')}>
          <option value="new">new</option>
          <option value="approved">approved</option>
          <option value="rejected">rejected</option>
        </select>
      </label>

      <label>
        Теги (через запятую)
        <input {...register('tags')} placeholder="ui, ux, backend" />
        {errors.tags && <span className="error">{errors.tags.message}</span>}
      </label>

      <button type="submit" disabled={creating || updating}>
        {creating || updating ? 'Сохранение…' : isEdit ? 'Сохранить' : 'Опубликовать'}
      </button>
    </form>
  );
}
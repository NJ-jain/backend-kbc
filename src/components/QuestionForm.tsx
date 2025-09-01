import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { questionApi } from '../services/api';
import { QuestionFormData, Question } from '../types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const schema = yup.object({
  questionText: yup.string().required('Question text is required').min(10, 'Question must be at least 10 characters'),
  options: yup.array().of(
    yup.object({
      label: yup.string().required('Label is required'),
      text: yup.string().required('Option text is required'),
    })
  ).length(4, 'Exactly 4 options are required').required(),
  correctIndex: yup.number().min(0).max(3).required('Correct answer is required'),
  difficulty: yup.string().oneOf(['easy', 'medium', 'hard']).required('Difficulty is required'),
  category: yup.string().required('Category is required'),
  targetAudience: yup.string().oneOf(['male', 'female', 'kids']).required('Target audience is required'),
  isActive: yup.boolean().required(),
});

interface QuestionFormProps {
  mode: 'create' | 'edit';
}

const QuestionForm: React.FC<QuestionFormProps> = ({ mode }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(mode === 'edit');

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuestionFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      questionText: '',
      options: [
        { label: 'A', text: '' },
        { label: 'B', text: '' },
        { label: 'C', text: '' },
        { label: 'D', text: '' },
      ],
      correctIndex: 0,
      difficulty: 'easy',
      category: 'general',
      targetAudience: 'male',
      isActive: true,
    },
  });

  const watchedOptions = watch('options');

  useEffect(() => {
    if (mode === 'edit' && id) {
      fetchQuestion();
    }
  }, [mode, id]);

  const fetchQuestion = async () => {
    try {
      const response = await questionApi.getQuestion(id!);
      const question = response.data;
      
      if (question) {
        reset({
          questionText: question.questionText,
          options: question.options,
          correctIndex: question.correctIndex,
          difficulty: question.difficulty,
          category: question.category,
          targetAudience: question.targetAudience,
          isActive: question.isActive,
        });
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      navigate('/questions');
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data: QuestionFormData) => {
    try {
      setLoading(true);
      
      if (mode === 'create') {
        await questionApi.createQuestion(data);
      } else {
        await questionApi.updateQuestion(id!, data);
      }
      
      navigate('/questions');
    } catch (error) {
      console.error('Error saving question:', error);
    } finally {
      setLoading(false);
    }
  };

  const addOption = () => {
    const currentOptions = watch('options');
    if (currentOptions.length < 6) {
      const newLabel = String.fromCharCode(65 + currentOptions.length); // A, B, C, D, E, F
      setValue('options', [...currentOptions, { label: newLabel, text: '' }]);
    }
  };

  const removeOption = (index: number) => {
    const currentOptions = watch('options');
    if (currentOptions.length > 2) {
      const newOptions = currentOptions.filter((_, i) => i !== index);
      setValue('options', newOptions);
      
      // Adjust correctIndex if needed
      const currentCorrectIndex = watch('correctIndex');
      if (currentCorrectIndex >= index && currentCorrectIndex > 0) {
        setValue('correctIndex', currentCorrectIndex - 1);
      } else if (currentCorrectIndex === index) {
        setValue('correctIndex', 0);
      }
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            {mode === 'create' ? 'Add New Question' : 'Edit Question'}
          </h2>

          <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6">
            {/* Question Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Text *
              </label>
              <Controller
                name="questionText"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    rows={4}
                    className={`block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.questionText ? 'border-red-300' : ''
                    }`}
                    placeholder="Enter your question here..."
                  />
                )}
              />
              {errors.questionText && (
                <p className="mt-1 text-sm text-red-600">{errors.questionText.message}</p>
              )}
            </div>

            {/* Options */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Options *
              </label>
              <div className="space-y-3">
                {watchedOptions.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Controller
                          name={`options.${index}.label`}
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className="w-16 border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                              placeholder="A"
                            />
                          )}
                        />
                        <Controller
                          name={`options.${index}.text`}
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className="flex-1 border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                              placeholder={`Option ${option.label}`}
                            />
                          )}
                        />
                        <Controller
                          name="correctIndex"
                          control={control}
                          render={({ field }) => (
                            <input
                              type="radio"
                              checked={field.value === index}
                              onChange={() => field.onChange(index)}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                            />
                          )}
                        />
                        <span className="text-sm text-gray-500">Correct</span>
                        {watchedOptions.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {errors.options && (
                <p className="mt-1 text-sm text-red-600">{errors.options.message}</p>
              )}
              {watchedOptions.length < 6 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-2 inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  <PlusIcon className="-ml-1 mr-1 h-4 w-4" />
                  Add Option
                </button>
              )}
            </div>

            {/* Difficulty, Category, and Target Audience */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty *
                </label>
                <Controller
                  name="difficulty"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  )}
                />
                {errors.difficulty && (
                  <p className="mt-1 text-sm text-red-600">{errors.difficulty.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                      placeholder="e.g., General Knowledge, Science, History"
                    />
                  )}
                />
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience *
                </label>
                <Controller
                  name="targetAudience"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="kids">Kids</option>
                    </select>
                  )}
                />
                {errors.targetAudience && (
                  <p className="mt-1 text-sm text-red-600">{errors.targetAudience.message}</p>
                )}
              </div>
            </div>

            {/* Active Status */}
            <div>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={field.onChange}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Active (this question will be available for use)
                    </label>
                  </div>
                )}
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/questions')}
                className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </div>
                ) : (
                  mode === 'create' ? 'Create Question' : 'Update Question'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default QuestionForm;

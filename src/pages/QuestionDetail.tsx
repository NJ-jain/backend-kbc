import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { questionApi } from '../services/api';
import { Question } from '../types';
import {
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

const QuestionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchQuestion();
    }
  }, [id]);

  const fetchQuestion = async () => {
    try {
      setLoading(true);
      const response = await questionApi.getQuestion(id!);
      setQuestion(response.data || null);
    } catch (error) {
      console.error('Error fetching question:', error);
      navigate('/questions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!question) return;
    
    if (window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      try {
        setDeleting(true);
        await questionApi.deleteQuestion(question._id);
        navigate('/questions');
      } catch (error) {
        console.error('Error deleting question:', error);
      } finally {
        setDeleting(false);
      }
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Question not found</h3>
        <p className="mt-1 text-sm text-gray-500">
          The question you're looking for doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/questions"
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" />
            Back to Questions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            to="/questions"
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" />
            Back
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Question Details</h1>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            to={`/questions/${question._id}/edit`}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            <PencilIcon className="-ml-1 mr-2 h-5 w-5" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
            )}
            Delete
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          {/* Question Header */}
          <div className="flex items-center justify-between mb-6">
                         <div className="flex items-center space-x-3">
               <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                 {question.difficulty}
               </span>
               <span className="text-sm text-gray-500">
                 {question.category}
               </span>
               <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                 question.targetAudience === 'male' ? 'bg-blue-100 text-blue-800' :
                 question.targetAudience === 'female' ? 'bg-pink-100 text-pink-800' :
                 'bg-yellow-100 text-yellow-800'
               }`}>
                 {question.targetAudience.charAt(0).toUpperCase() + question.targetAudience.slice(1)}
               </span>
               {question.isActive ? (
                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                   Active
                 </span>
               ) : (
                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                   Inactive
                 </span>
               )}
             </div>
            <div className="text-sm text-gray-500">
              Created: {formatDate(question.createdAt)}
            </div>
          </div>

          {/* Question Text */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Question</h2>
            <p className="text-gray-700 text-base leading-relaxed">
              {question.questionText}
            </p>
          </div>

          {/* Options */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Options</h3>
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <div
                  key={index}
                  className={`flex items-center p-4 rounded-lg border-2 ${
                    index === question.correctIndex
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-300 mr-4">
                    <span className="text-sm font-medium text-gray-700">
                      {option.label}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900">{option.text}</p>
                  </div>
                  {index === question.correctIndex && (
                    <CheckCircleIcon className="h-6 w-6 text-green-500" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Correct Answer */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
              <span className="text-sm font-medium text-green-800">
                Correct Answer: {question.options[question.correctIndex]?.label} - {question.options[question.correctIndex]?.text}
              </span>
            </div>
          </div>

          {/* Metadata */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Question ID</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">{question._id}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(question.updatedAt)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Difficulty Level</dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">{question.difficulty}</dd>
              </div>
                             <div>
                 <dt className="text-sm font-medium text-gray-500">Category</dt>
                 <dd className="mt-1 text-sm text-gray-900">{question.category}</dd>
               </div>
               <div>
                 <dt className="text-sm font-medium text-gray-500">Target Audience</dt>
                 <dd className="mt-1 text-sm text-gray-900 capitalize">{question.targetAudience}</dd>
               </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionDetail;

'use client';

import React, { useState, useTransition, useOptimistic } from 'react';
import { submitFeedback, Feedback } from '../actions/submitFeedback';

interface FeedbackClientProps {
  initialFeedbacks: Feedback[];
}

export default function FeedbackClient({ initialFeedbacks }: FeedbackClientProps) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedbacks);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('General');
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  
  // Filter and Sort states
  const [activeFilter, setActiveFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'highest-rating' | 'lowest-rating'>('newest');

  // React transition for Server Action
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Instant local submission handler
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!message.trim()) {
      setErrorMessage('Please enter a feedback message.');
      return;
    }

    const tempId = 'temp-' + Date.now();
    const optimisticFeedback: Feedback & { isPending?: boolean } = {
      id: tempId,
      name: name.trim() || 'Anonymous',
      email: email.trim() || 'anonymous@example.com',
      category,
      rating,
      message: message.trim(),
      createdAt: new Date().toISOString(),
      isPending: true
    };

    // 1. Immediately update UI state
    setFeedbacks(prev => [optimisticFeedback, ...prev]);

    // Clear form inputs
    setName('');
    setEmail('');
    setCategory('General');
    setRating(5);
    setMessage('');

    // 2. Trigger Server Action to save feedback to the JSON file
    const formData = new FormData();
    formData.append('name', optimisticFeedback.name);
    formData.append('email', optimisticFeedback.email);
    formData.append('category', optimisticFeedback.category);
    formData.append('rating', optimisticFeedback.rating.toString());
    formData.append('message', optimisticFeedback.message);

    startTransition(async () => {
      try {
        const updatedList = await submitFeedback(formData);
        // Replace current state with official server list
        setFeedbacks(updatedList);
        setSuccessMessage('Thank you! Your feedback has been saved successfully.');
        setTimeout(() => setSuccessMessage(null), 5000);
      } catch (err) {
        console.error(err);
        setErrorMessage('Failed to save feedback on the server. Please try again.');
        // Remove the optimistic feedback on failure
        setFeedbacks(prev => prev.filter(f => f.id !== tempId));
      }
    });
  };

  // Filter and sort the feedbacks list
  const filteredFeedbacks = feedbacks.filter(fb => {
    if (activeFilter === 'All') return true;
    return fb.category.toLowerCase() === activeFilter.toLowerCase();
  });

  const sortedFeedbacks = [...filteredFeedbacks].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'highest-rating') {
      return b.rating - a.rating;
    }
    if (sortBy === 'lowest-rating') {
      return a.rating - b.rating;
    }
    return 0;
  });

  const categories = ['All', 'General', 'Bug Report', 'Feature Request'];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="px-3 py-1 text-xs font-semibold tracking-wider text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 rounded-full uppercase">
            User Voice
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
            Product Feedback Portal
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-zinc-600 dark:text-zinc-400">
            Share your experiences, report issues, or request new features. Your feedback directly helps us build a better experience.
          </p>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Feedback Form (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 sm:p-8 transition-all hover:shadow-2xl">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 113.03 3.03L12 4H9v3l1.586-1.586z" />
              </svg>
              Share Your Thoughts
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label htmlFor="form-name" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  id="form-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe (Optional)"
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="form-email" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  id="form-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. john@example.com (Optional)"
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
                />
              </div>

              {/* Category */}
              <div>
                <label htmlFor="form-category" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Feedback Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['General', 'Bug Report', 'Feature Request'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                        category === cat
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 ring-2 ring-teal-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(null)}
                      className="p-1 rounded-full text-zinc-300 dark:text-zinc-700 hover:scale-110 active:scale-95 transition-all focus:outline-none"
                    >
                      <svg
                        className={`w-8 h-8 transition-colors duration-150 ${
                          star <= (hoveredRating !== null ? hoveredRating : rating)
                            ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.3)]'
                            : 'text-zinc-300 dark:text-zinc-700 fill-transparent'
                        }`}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.969 0 1.371 1.24.588 1.81l-3.97 2.883a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.971-2.883a1 1 0 00-1.178 0l-3.97 2.883c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118L2.98 10.12c-.783-.57-.38-1.81.588-1.81h4.907a1 1 0 00.95-.69l1.519-4.674z" />
                      </svg>
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                    {rating === 5 ? 'Excellent' : rating === 4 ? 'Very Good' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : 'Poor'}
                  </span>
                </div>
              </div>

              {/* Message */}
              <div>
                <label htmlFor="form-message" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Message
                </label>
                <textarea
                  id="form-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What's on your mind? Be descriptive!"
                  rows={4}
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all resize-none"
                />
              </div>

              {/* Action Messages */}
              {errorMessage && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-lg border border-rose-100 dark:border-rose-900/50 flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-lg border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {successMessage}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isPending}
                className="relative w-full py-3 rounded-lg font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Saving Feedback...
                  </span>
                ) : (
                  'Submit Feedback'
                )}
              </button>
            </form>
          </div>

          {/* Column 2: Feedbacks List (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Filter and Sort bar */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
              {/* Category Pills */}
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveFilter(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      activeFilter === cat
                        ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-sm'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700/60'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sorting Selection */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850 text-xs font-semibold text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="highest-rating">Highest Rating</option>
                  <option value="lowest-rating">Lowest Rating</option>
                </select>
              </div>
            </div>

            {/* Feedback items container */}
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {sortedFeedbacks.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8">
                  <svg className="mx-auto h-12 w-12 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">No feedback yet</h3>
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    Be the first to share your thoughts using the form on the left!
                  </p>
                </div>
              ) : (
                sortedFeedbacks.map((fb) => {
                  const isPendingItem = !!(fb as any).isPending;
                  return (
                    <div
                      key={fb.id}
                      className={`relative bg-white dark:bg-zinc-900 border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 ${
                        isPendingItem
                          ? 'border-teal-300 dark:border-teal-850 bg-teal-50/20 dark:bg-teal-950/10 opacity-70 animate-pulse'
                          : 'border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      {/* Top Row: User & Category */}
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                            {fb.name}
                            {isPendingItem && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-400 animate-pulse">
                                Saving...
                              </span>
                            )}
                          </h4>
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {new Date(fb.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>

                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          fb.category === 'Bug Report'
                            ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40'
                            : fb.category === 'Feature Request'
                            ? 'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900/40'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}>
                          {fb.category}
                        </span>
                      </div>

                      {/* Middle Row: Rating Stars */}
                      <div className="flex items-center mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            className={`w-4 h-4 ${
                              star <= fb.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-zinc-200 dark:text-zinc-700 fill-transparent'
                            }`}
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.969 0 1.371 1.24.588 1.81l-3.97 2.883a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.971-2.883a1 1 0 00-1.178 0l-3.97 2.883c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118L2.98 10.12c-.783-.57-.38-1.81.588-1.81h4.907a1 1 0 00.95-.69l1.519-4.674z" />
                          </svg>
                        ))}
                      </div>

                      {/* Message Content */}
                      <p className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
                        {fb.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

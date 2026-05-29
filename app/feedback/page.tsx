import React from 'react';
import FeedbackClient from './FeedbackClient';
import { getFeedbacks } from '../actions/submitFeedback';

export const dynamic = 'force-dynamic';

export default async function FeedbackPage() {
  const feedbacks = await getFeedbacks();

  return (
    <FeedbackClient initialFeedbacks={feedbacks} />
  );
}

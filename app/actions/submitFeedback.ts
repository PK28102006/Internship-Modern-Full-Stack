'use server'

import path from 'path';
import fs from 'fs/promises';
import { revalidatePath } from 'next/cache';

export interface Feedback {
  id: string;
  name: string;
  email: string;
  category: string;
  rating: number;
  message: string;
  createdAt: string;
}

const filePath = path.join(process.cwd(), 'app', 'data', 'feedback.json');

// Helper to read feedbacks safely
export async function getFeedbacks(): Promise<Feedback[]> {
  try {
    const fileData = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileData);
  } catch (error) {
    // If the file doesn't exist or is invalid, return an empty array
    return [];
  }
}

export async function submitFeedback(formData: FormData): Promise<Feedback[]> {
  const name = formData.get('name') as string || 'Anonymous';
  const email = formData.get('email') as string || '';
  const category = formData.get('category') as string || 'General';
  const rating = parseInt(formData.get('rating') as string || '5', 10);
  const message = formData.get('message') as string || '';

  const newFeedback: Feedback = {
    id: Date.now().toString(),
    name,
    email,
    category,
    rating,
    message,
    createdAt: new Date().toISOString()
  };

  const currentFeedbacks = await getFeedbacks();
  // Add new feedback to the top of the list so it is shown first
  const updatedFeedbacks = [newFeedback, ...currentFeedbacks];

  // Save back to the file
  await fs.writeFile(filePath, JSON.stringify(updatedFeedbacks, null, 2), 'utf-8');

  // Trigger path revalidation for Next.js to update the page
  revalidatePath('/feedback');

  return updatedFeedbacks;
}

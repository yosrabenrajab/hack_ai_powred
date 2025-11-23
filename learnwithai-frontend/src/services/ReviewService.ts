import apiClient, { API_ENDPOINTS } from './apiClient';
import type { ReviewSubmissionPayload } from '../types/lesson-interaction';

class ReviewService {
    // Submit a lesson review
    async submitReview(payload: ReviewSubmissionPayload): Promise<void> {
        await apiClient.post(API_ENDPOINTS.REVIEWS, {
            lesson: payload.lesson_id,
            rating: payload.rating,
            comment: payload.comment,
        });
    }
}

export default new ReviewService();

import type { NewsletterSubscriber } from '@/types/admin'
import { apiRequest } from './api'

export const newsletterService = {
  async subscribe(email: string): Promise<NewsletterSubscriber> {
    return apiRequest<NewsletterSubscriber>('/newsletter/subscribe', {
      method: 'POST',
      body: { email },
      skipAuth: true
    })
  }
}

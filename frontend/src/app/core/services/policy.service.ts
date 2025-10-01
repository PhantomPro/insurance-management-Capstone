import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'

@Injectable({ providedIn: 'root' })
export class PolicyService {
  private base = '/api/v1/policies'
  constructor(private http: HttpClient) {}

  listProducts() { return this.http.get(`${this.base}`) }
  createPolicy(body: { code: string; title: string; description: string; premium: number; termMonths: number; minSumInsured: number }) {
    return this.http.post(`${this.base}`, body)
  }
  deletePolicy(id: string) { return this.http.delete(`${this.base}/${id}`) }
  purchasePolicy(id: string, body?: { startDate?: string; termMonths?: number; nominee?: any }) {
    return this.http.post(`${this.base}/${id}/purchase`, body || {})
  }
  myPolicies() { return this.http.get(`${this.base}/user/my`) }
  cancelMyPolicy(id: string) { return this.http.put(`${this.base}/user/my/${id}/cancel`, {}) }
  
  // Admin methods for user policies
  getAllUserPolicies() { return this.http.get('/api/v1/admin/user-policies') }
  deleteUserPolicy(id: string) { return this.http.delete(`/api/v1/admin/user-policies/${id}`) }
}




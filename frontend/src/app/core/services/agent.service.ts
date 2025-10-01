import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'

@Injectable({ providedIn: 'root' })
export class AgentService {
  private base = '/api/v1/agents'
  constructor(private http: HttpClient) {}

  createAgent(body: { name: string; email: string; password: string }) { return this.http.post(this.base, body) }
  listAgents() { return this.http.get(this.base) }
  deleteAgent(id: string) { return this.http.delete(`${this.base}/${id}`) }
  assignAgent(agentId: string, policyId: string) { return this.http.put(`${this.base}/${agentId}/assign`, { policyId }) }
  listAssignedPolicies(agentId: string) { return this.http.get(`${this.base}/${agentId}/policies`) }
  unassignAgent(agentId: string, policyId: string) { return this.http.put(`${this.base}/${agentId}/unassign`, { policyId }) }
  approvePolicy(policyId: string) { return this.http.put(`${this.base}/policies/${policyId}/approve`, {}) }
  rejectPolicy(policyId: string) { return this.http.put(`${this.base}/policies/${policyId}/reject`, {}) }
}






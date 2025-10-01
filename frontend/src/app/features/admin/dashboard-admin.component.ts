import { Component, inject, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { PolicyService } from '../../core/services/policy.service'
import { AgentService } from '../../core/services/agent.service'

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-admin.component.html'
})
export class DashboardAdminComponent implements OnInit {
  private policiesApi = inject(PolicyService)
  private agentsApi = inject(AgentService)

  policies: any[] = []
  agents: any[] = []
  assigned: Record<string, any[]> = {}
  userPolicies: any[] = []
  policyForm: any = { code: '', title: '', description: '', premium: null, termMonths: null, minSumInsured: null }
  agentForm: any = { name: '', email: '', password: '' }
  assignForm: any = { agentId: '', policyId: '' }

  ngOnInit(){
    this.loadPolicies(); this.loadAgents(); this.loadUserPolicies()
  }

  loadPolicies(){ this.policiesApi.listProducts().subscribe((res:any)=> this.policies = res?.data || res || []) }
  loadAgents(){
    this.agentsApi.listAgents().subscribe((res:any)=> {
      this.agents = res?.data || res || []
      for (const agent of this.agents) {
        if (agent?._id) this.loadAssigned(agent._id)
      }
    })
  }
  loadAssigned(agentId: string){ this.agentsApi.listAssignedPolicies(agentId).subscribe((res:any)=> this.assigned[agentId] = res?.data || res || []) }
  loadUserPolicies(){ this.policiesApi.getAllUserPolicies().subscribe((res:any)=> this.userPolicies = res?.data || res || []) }
  
  createPolicy(){ 
    const {code, title, description, premium, termMonths, minSumInsured} = this.policyForm;
    if(!code || !title || !premium || !termMonths) return;
    this.policiesApi.createPolicy({code, title, description, premium, termMonths, minSumInsured: minSumInsured || premium * 10}).subscribe({
      next: () => {
        this.policyForm = {code: '', title: '', description: '', premium: null, termMonths: null, minSumInsured: null};
        this.loadPolicies();
      },
      error: (err) => {
        console.error('Error creating policy:', err);
        alert('Error creating policy: ' + (err?.error?.message || err?.message || 'Unknown error'));
      }
    });
  }
  
  deletePolicy(id: string) {
    if(confirm('Are you sure you want to delete this policy?')) {
      this.policiesApi.deletePolicy(id).subscribe({
        next: () => {
          this.loadPolicies();
        },
        error: (err) => {
          console.error('Error deleting policy:', err);
          alert('Error deleting policy: ' + (err?.error?.message || err?.message || 'Unknown error'));
        }
      });
    }
  }
  
  createAgent() {
    const {name, email, password} = this.agentForm;
    if(!name || !email || !password) return;
    this.agentsApi.createAgent({name, email, password}).subscribe({
      next: () => {
        this.agentForm = {name: '', email: '', password: ''};
        this.loadAgents();
      },
      error: (err) => {
        console.error('Error creating agent:', err);
        alert('Error creating agent: ' + (err?.error?.message || err?.message || 'Unknown error'));
      }
    });
  }
  
  deleteAgent(id: string) {
    if(confirm('Are you sure you want to delete this agent?')) {
      this.agentsApi.deleteAgent(id).subscribe({
        next: () => {
          this.loadAgents();
        },
        error: (err) => {
          console.error('Error deleting agent:', err);
          alert('Error deleting agent: ' + (err?.error?.message || err?.message || 'Unknown error'));
        }
      });
    }
  }
  
  assign(){
    let {agentId, policyId} = this.assignForm;
    agentId = (agentId || '').trim();
    policyId = (policyId || '').trim();
    if(!agentId || !policyId){ alert('Agent ID and User Policy ID are required'); return; }
    this.agentsApi.assignAgent(agentId, policyId).subscribe({
      next: () => {
        this.assignForm = {agentId:'',policyId:''}
        this.loadAssigned(agentId)
      },
      error: (err) => {
        const msg = err?.error?.message || err?.message || 'Assignment failed';
        alert('Assign failed: ' + msg + '\nHint: Use the User Policy ID (from a purchased policy), not the Policy Product ID.');
      }
    })
  }
  unassign(agentId: string, policyId: string){ this.agentsApi.unassignAgent(agentId, policyId).subscribe(()=> this.loadAssigned(agentId)) }
  
  deleteUserPolicy(id: string) {
    if(confirm('Are you sure you want to delete this customer policy request?')) {
      this.policiesApi.deleteUserPolicy(id).subscribe({
        next: () => {
          this.loadUserPolicies();
        },
        error: (err) => {
          console.error('Error deleting user policy:', err);
          alert('Error deleting user policy: ' + (err?.error?.message || err?.message || 'Unknown error'));
        }
      });
    }
  }
}

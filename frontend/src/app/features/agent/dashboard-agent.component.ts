import { Component, inject, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { AgentService } from '../../core/services/agent.service'

@Component({
  selector: 'app-dashboard-agent',
  standalone: true,
  imports: [CommonModule],
  template: `
  <h1 class="text-2xl font-semibold mb-4">Agent Dashboard</h1>
  <div class="grid grid-cols-1 gap-4">
    <!-- All Policies Section -->
    <section class="p-4 bg-white rounded-lg shadow">
      <div class="flex items-center justify-between mb-2">
        <h2 class="font-semibold">My Assigned Policies</h2>
        <button class="text-sm px-3 py-1.5 bg-gray-900 text-white rounded" (click)="loadAssignedPolicies()">Refresh</button>
      </div>
      <div class="mt-2">
        <div *ngIf="assignedPolicies.length === 0" class="text-gray-500 text-sm">No policies assigned to you</div>
        <div *ngFor="let policy of assignedPolicies" class="flex items-center justify-between gap-2 p-3 border rounded mb-2" 
             [ngClass]="{
               'border-green-200 bg-green-50': policy.status === 'APPROVED',
               'border-red-200 bg-red-50': policy.status === 'REJECTED',
               'border-gray-200': policy.status === 'ACTIVE'
             }">
          <div class="flex-1">
            <div class="font-medium">{{ policy.policyProductId?.title || policy.policyProductId?.name || 'Unknown Policy' }}</div>
            <div class="text-sm text-gray-600">Customer: {{ policy.userId?.name || policy.userId?.email || 'Unknown' }}</div>
            <div class="text-sm font-medium" 
                 [ngClass]="{
                   'text-green-600': policy.status === 'APPROVED',
                   'text-red-600': policy.status === 'REJECTED',
                   'text-gray-600': policy.status === 'ACTIVE'
                 }">
              Status: {{ policy.status }}
            </div>
            <div class="text-sm text-gray-600">Policy ID: {{ policy._id }}</div>
          </div>
          <div class="flex items-center gap-2">
            <div *ngIf="policy.status === 'APPROVED'" class="text-green-600 font-medium text-sm">
              ✓ Approved
            </div>
            <div *ngIf="policy.status === 'REJECTED'" class="text-red-600 font-medium text-sm">
              ✗ Rejected
            </div>
            <div *ngIf="policy.status === 'ACTIVE'" class="flex gap-2">
              <button (click)="approvePolicy(policy._id)" class="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm">
                Approve
              </button>
              <button (click)="rejectPolicy(policy._id)" class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm">
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
  `
})
export class DashboardAgentComponent implements OnInit {
  private agentsApi = inject(AgentService)
  
  assignedPolicies: any[] = []

  ngOnInit(){ 
    this.loadAssignedPolicies()
  }
  
  loadAssignedPolicies(){
    // Get current user ID from localStorage
    const userId = localStorage.getItem('im_userId')
    if (userId) {
      this.agentsApi.listAssignedPolicies(userId).subscribe({
        next: (res: any) => {
          this.assignedPolicies = res?.data || res || []
          console.log('Assigned policies:', this.assignedPolicies)
        },
        error: (err) => {
          console.error('Error loading assigned policies:', err)
          this.assignedPolicies = []
          // Don't let this error cause a redirect to login
        }
      })
    }
  }
  
  approvePolicy(policyId: string) {
    if (confirm('Are you sure you want to approve this policy?')) {
      this.agentsApi.approvePolicy(policyId).subscribe({
        next: () => {
          console.log('Policy approved successfully');
          this.loadAssignedPolicies();
        },
        error: (err) => {
          console.error('Error approving policy:', err);
          alert('Error approving policy: ' + (err?.error?.message || err?.message || 'Unknown error'));
        }
      });
    }
  }

  rejectPolicy(policyId: string) {
    if (confirm('Are you sure you want to reject this policy?')) {
      this.agentsApi.rejectPolicy(policyId).subscribe({
        next: () => {
          console.log('Policy rejected successfully');
          this.loadAssignedPolicies();
        },
        error: (err) => {
          console.error('Error rejecting policy:', err);
          alert('Error rejecting policy: ' + (err?.error?.message || err?.message || 'Unknown error'));
        }
      });
    }
  }

}



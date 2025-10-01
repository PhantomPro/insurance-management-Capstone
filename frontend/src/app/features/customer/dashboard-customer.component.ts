import { Component, inject, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { PolicyService } from '../../core/services/policy.service'
import { PolicyCardComponent } from '../../shared/policy-card.component'

@Component({
  selector: 'app-dashboard-customer',
  standalone: true,
  imports: [CommonModule, FormsModule, PolicyCardComponent],
  template: `
  <h1 class="text-2xl font-semibold mb-4">Customer Dashboard</h1>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
    <section class="p-4 bg-white rounded-lg shadow lg:col-span-2">
      <div class="flex items-center justify-between mb-2">
        <h2 class="font-semibold">Available Policies</h2>
        <button class="text-sm px-3 py-1.5 bg-gray-900 text-white rounded" (click)="loadPolicies()">Refresh</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        <app-policy-card *ngFor="let p of policies" [policy]="p" (purchase)="purchase(p._id)"></app-policy-card>
      </div>
    </section>

    <section class="p-4 bg-white rounded-lg shadow">
      <div class="flex items-center justify-between mb-2">
        <h2 class="font-semibold">Quick Purchase</h2>
      </div>
      <form class="space-y-3" (ngSubmit)="onPurchase()">
        <input class="w-full border rounded px-3 py-2" placeholder="Policy ID" [(ngModel)]="purchaseForm.id" name="pid" required />
        <input class="w-full border rounded px-3 py-2" placeholder="Start Date" type="date" [(ngModel)]="purchaseForm.startDate" name="startDate" />
        <input class="w-full border rounded px-3 py-2" placeholder="Term (months)" type="number" [(ngModel)]="purchaseForm.termMonths" name="termMonths" />
        <input class="w-full border rounded px-3 py-2" placeholder="Nominee" [(ngModel)]="purchaseForm.nominee" name="nominee" />
        <button class="w-full bg-indigo-600 text-white rounded py-2">Purchase</button>
      </form>
    </section>

    <section class="p-4 bg-white rounded-lg shadow lg:col-span-2">
      <div class="flex items-center justify-between mb-2">
        <h2 class="font-semibold">My Policies</h2>
        <button class="text-sm px-3 py-1.5 bg-gray-900 text-white rounded" (click)="loadMyPolicies()">Refresh</button>
      </div>
      <div class="mt-2">
        <div *ngIf="myPoliciesList.length === 0" class="text-gray-500 text-sm">No active policies</div>
        <div *ngFor="let up of myPoliciesList" class="flex items-center justify-between gap-2 p-2 border rounded mb-2">
          <div class="flex-1">
            <div class="font-medium">{{ up.policyProductId?.title || up.policyProductId?.name || 'Unknown Policy' }}</div>
            <div class="text-sm text-gray-600">Status: {{ up.status }}</div>
            <div class="text-sm text-gray-600">ID: {{ up._id }}</div>
          </div>
          <button *ngIf="up.status !== 'CANCELLED'" class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm" (click)="cancel(up._id)">
            Cancel
          </button>
        </div>
      </div>
    </section>

    
  </div>
  `
})
export class DashboardCustomerComponent implements OnInit {
  private policiesApi = inject(PolicyService)

  policies: any[] = []
  myPoliciesList: any[] = []
  purchaseForm = { id: '', startDate: '', termMonths: null as any, nominee: '' }

  ngOnInit() {
    this.loadPolicies()
    this.loadMyPolicies()
    
  }

  loadPolicies() { this.policiesApi.listProducts().subscribe((res: any)=> this.policies = res?.data || res || []) }
  purchase(id: string) { this.policiesApi.purchasePolicy(id, { startDate: new Date().toISOString().split('T')[0] }).subscribe(()=> this.loadMyPolicies()) }
  onPurchase(){ if(!this.purchaseForm.id) return; this.policiesApi.purchasePolicy(this.purchaseForm.id, { startDate: this.purchaseForm.startDate || new Date().toISOString().split('T')[0], termMonths: this.purchaseForm.termMonths || undefined, nominee: this.purchaseForm.nominee || undefined }).subscribe(()=>{ this.purchaseForm={id:'',startDate:'',termMonths:null,nominee:''}; this.loadMyPolicies() }) }
  loadMyPolicies() { 
    this.policiesApi.myPolicies().subscribe({
      next: (res: any) => {
        console.log('My policies response:', res);
        const list = res?.data || res || [];
        this.myPoliciesList = list.filter((p:any)=> p.status !== 'CANCELLED');
        console.log('My policies list:', this.myPoliciesList);
      },
      error: (err) => {
        console.error('Error loading policies:', err);
        this.myPoliciesList = [];
      }
    });
  }
  cancel(id: string) { 
    this.policiesApi.cancelMyPolicy(id).subscribe({
      next: () => {
        console.log('Policy cancelled successfully');
        this.myPoliciesList = this.myPoliciesList.filter((p:any)=> p._id !== id);
      },
      error: (err) => {
        console.error('Error cancelling policy:', err);
        alert('Error cancelling policy: ' + (err?.error?.message || err?.message || 'Unknown error'));
      }
    });
  }
  
}



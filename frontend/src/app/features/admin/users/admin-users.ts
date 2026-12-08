import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminUsersApi, StaffRow, permGroups } from '../../../core/services/admin-users-api';
import { AdminAuthService } from '../../../core/services/admin-auth';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { fdatetime } from '../shared/admin-format';

@Component({
  selector: 'app-admin-users',
  imports: [AdminPageHeader, ConfirmDialog],
  template: `
<app-admin-page-header title="Users &amp; roles" eyebrow="Administration" subtitle="Staff accounts, what each role may do, and a trail of who changed what.">
  @if (tab() === 'activity') {
    <button type="button" (click)="exportCsv()" class="inline-flex items-center gap-1 px-gutter-lg h-11 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">
      <span class="material-symbols-outlined text-[18px]">download</span>Export CSV</button>
  }
</app-admin-page-header>

@if (tabs().length === 0) {
  <p class="font-body text-body-md text-light-on-surface-variant">Your role does not include staff management or the activity log.</p>
} @else {
<div class="flex gap-1 border-b border-light-outline-variant mb-gutter-xl overflow-x-auto admin-scroll" role="tablist">
  @for (t of tabs(); track t.key) {
    <button type="button" role="tab" [attr.aria-selected]="tab() === t.key" (click)="go(t.key)"
      class="px-gutter-lg h-11 shrink-0 font-label text-label-md border-b-2 -mb-px transition-colors"
      [class]="tab() === t.key ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant'">{{ t.label }}</button>
  }
</div>
}

@if (errMsg()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm bg-error/10 text-error font-body text-body-sm" role="alert">{{ errMsg() }}</div>
}
@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'" role="status">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

@if (tab() === 'staff') {
  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
      <h2 class="font-headline text-title-lg">Add staff member</h2>
      <div><label [class]="lbl">Name</label><input type="text" [value]="iName()" (input)="iName.set($any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Email</label><input type="email" [value]="iEmail()" (input)="iEmail.set($any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Temporary password</label>
        <input type="password" autocomplete="new-password" [value]="iPass()" (input)="iPass.set($any($event.target).value)" [class]="inp">
        <span class="block mt-1 font-body text-body-sm text-light-on-surface-variant">At least 8 characters with upper and lower case letters and a number. Share it with them privately.</span></div>
      <div><label [class]="lbl">Role</label>
        <select (change)="iRole.set($any($event.target).value)" [class]="inp">
          @for (r of assignable(); track r.name) { <option [value]="r.name" [selected]="r.name === newRole()">{{ r.label }}</option> }
        </select></div>
      <button type="button" (click)="invite()" [disabled]="busy()" class="h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-60">{{ busy() ? 'Creating...' : 'Create staff account' }}</button>
    </section>

    <div class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
      <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[720px] text-left">
        <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
          <th class="px-gutter-lg py-gutter-sm">ID</th><th class="px-gutter-lg py-gutter-sm">Name</th><th class="px-gutter-lg py-gutter-sm">Role</th><th class="px-gutter-lg py-gutter-sm">Last sign-in</th><th class="px-gutter-lg py-gutter-sm">Status</th><th></th></tr></thead>
        <tbody>
          @for (s of api.staff(); track s.id) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">#{{ s.id }}</td>
              <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ s.name }}@if (isMe(s)) { <span class="ml-1 font-body text-body-sm text-light-on-surface-variant">(you)</span> }<span class="block font-body text-body-sm text-light-on-surface-variant">{{ s.email }}</span></td>
              <td class="px-gutter-lg py-gutter-md">
                <select (change)="changeRole(s, $event)" [disabled]="isMe(s)" [attr.aria-label]="'Role for ' + s.name" class="h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-sm disabled:opacity-60">
                  @for (r of api.roles(); track r.name) { <option [value]="r.name" [selected]="r.name === s.role">{{ r.label }}</option> }
                </select></td>
              <td class="px-gutter-lg py-gutter-md font-body text-body-sm whitespace-nowrap">{{ s.lastLoginAt ? fdatetime(s.lastLoginAt) : 'Never' }}</td>
              <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase"
                [class]="s.active ? 'bg-success/20 text-success' : 'bg-error/15 text-error'">{{ s.active ? 'Active' : 'Off' }}</span></td>
              <td class="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                <button type="button" (click)="toggle(s)" [disabled]="isMe(s)" class="abtn disabled:opacity-40" [class.abtn-danger]="s.active">{{ s.active ? 'Switch off' : 'Switch on' }}</button></td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">No staff accounts yet.</td></tr>
          }
        </tbody></table></div>
    </div>
  </div>
}

@if (tab() === 'roles') {
  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm h-fit">
      <h2 class="font-headline text-title-lg">Roles</h2>
      @for (r of api.roles(); track r.name) {
        <button type="button" (click)="pick(r.name)" [attr.aria-pressed]="role()?.name === r.name"
          class="text-left p-gutter-sm rounded-sm border font-body text-body-sm transition-colors"
          [class]="role()?.name === r.name ? 'border-light-primary bg-light-surface-container-low ring-1 ring-light-primary' : 'border-light-outline-variant hover:border-light-primary'">
          <span class="font-label text-label-md block">{{ r.label }} <span class="font-body text-light-on-surface-variant">({{ r.users }})</span></span>
          <span class="text-light-on-surface-variant">{{ r.description || 'No description' }}</span></button>
      }
      <div class="border-t border-light-outline-variant pt-gutter-md mt-gutter-sm flex flex-col gap-gutter-sm">
        <label [class]="lbl">New role</label>
        <input type="text" [value]="rName()" (input)="rName.set($any($event.target).value)" placeholder="Role name" [class]="inp">
        <input type="text" [value]="rDesc()" (input)="rDesc.set($any($event.target).value)" placeholder="Short description" [class]="inp">
        <button type="button" (click)="addRole()" class="h-11 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Create role</button>
      </div>
    </section>

    <section class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
      <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h2 class="font-headline text-title-lg">Permissions: {{ role()?.label }}</h2>
        <div class="flex gap-gutter-sm">
          @if (role() && !role()!.locked) {
            @if (!role()!.system) {
              <button type="button" (click)="askDelete()" class="px-gutter-lg h-10 rounded-sm border border-light-outline-variant font-label text-label-md text-error hover:border-error">Delete role</button>
            }
            <button type="button" (click)="savePerms()" class="px-gutter-lg h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Save permissions</button>
          }
        </div>
      </div>
      @if (locked()) { <p class="font-body text-body-sm text-light-on-surface-variant">This role always has full access and cannot be changed.</p> }
      <div class="grid sm:grid-cols-2 gap-gutter-lg">
        @for (g of groups(); track g.group) {
          <div class="flex flex-col gap-gutter-sm">
            <h3 class="font-label text-label-sm uppercase text-light-on-surface-variant">{{ g.group }}</h3>
            @for (i of g.items; track i.key) {
              <label class="flex items-center gap-gutter-sm font-body text-body-sm">
                <input type="checkbox" [checked]="has(i.key)" [disabled]="locked()" (change)="togglePerm(i.key)" class="w-5 h-5"><span>{{ i.label }}</span></label>
            }
          </div>
        }
      </div>
    </section>
  </div>
}

@if (tab() === 'activity') {
  <div class="flex flex-wrap gap-gutter-sm mb-gutter-lg">
    <select (change)="onMod($any($event.target).value)" aria-label="Filter by module" class="h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
      <option value="all" [selected]="mod() === 'all'">All modules</option>
      @for (m of api.modules(); track m) { <option [value]="m" [selected]="mod() === m">{{ m }}</option> }
    </select>
    <input type="search" [value]="q()" (input)="onSearch($any($event.target).value)" placeholder="Search action" aria-label="Search activity" class="h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md w-full sm:w-72">
  </div>
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[720px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Time</th><th class="px-gutter-lg py-gutter-sm">Staff</th><th class="px-gutter-lg py-gutter-sm">Module</th><th class="px-gutter-lg py-gutter-sm">Action</th></tr></thead>
      <tbody>
        @for (l of api.logs(); track l.id) {
          <tr class="border-t border-light-outline-variant">
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm whitespace-nowrap">{{ fdatetime(l.at) }}</td>
            <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ l.staff }}<span class="block font-body text-body-sm text-light-on-surface-variant">{{ l.role }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ l.module }}</td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ l.action }}</td>
          </tr>
        } @empty {
          <tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">No activity matches this filter.</td></tr>
        }
      </tbody></table></div>
  </div>
  @if (api.logLastPage() > 1) {
    <div class="flex items-center justify-between mt-gutter-md font-body text-body-sm">
      <span>Page {{ api.logPage() }} of {{ api.logLastPage() }} &middot; {{ api.logTotal() }} entries</span>
      <div class="flex gap-gutter-sm">
        <button type="button" class="abtn disabled:opacity-40" [disabled]="api.logPage() <= 1" (click)="loadLogs(api.logPage() - 1)">Previous</button>
        <button type="button" class="abtn disabled:opacity-40" [disabled]="api.logPage() >= api.logLastPage()" (click)="loadLogs(api.logPage() + 1)">Next</button>
      </div>
    </div>
  }
}

@if (tab() === 'customers') {
  <div class="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
    <input type="search" [value]="aq()" (input)="onAccSearch($any($event.target).value)" placeholder="Search name, phone or email" aria-label="Search customers" class="h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md w-full sm:w-80">
    <span class="font-body text-body-sm text-light-on-surface-variant">{{ api.accCounts().total }} registered &middot; {{ api.accCounts().blocked }} blocked. Block or unblock from the Customers page.</span>
  </div>
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[760px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">ID</th><th class="px-gutter-lg py-gutter-sm">Customer</th><th class="px-gutter-lg py-gutter-sm">Orders</th>
        <th class="px-gutter-lg py-gutter-sm">Joined</th><th class="px-gutter-lg py-gutter-sm">Last sign-in</th><th class="px-gutter-lg py-gutter-sm">Status</th></tr></thead>
      <tbody>
        @for (c of api.accounts(); track c.id) {
          <tr (click)="openCustomer(c.id)" (keydown.enter)="openCustomer(c.id)" tabindex="0" class="border-t border-light-outline-variant cursor-pointer hover:bg-light-surface-container-low">
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">#{{ c.id }}</td>
            <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ c.name }}<span class="block font-body text-body-sm text-light-on-surface-variant">{{ c.email || 'No email' }} &middot; {{ c.phone }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ c.orders }}<span class="block text-light-on-surface-variant">Rs. {{ c.spent.toLocaleString('en-US') }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm whitespace-nowrap">{{ c.joinedAt ? fdatetime(c.joinedAt) : '-' }}</td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm whitespace-nowrap">{{ c.lastLoginAt ? fdatetime(c.lastLoginAt) : 'Never' }}</td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase"
              [class]="c.blocked ? 'bg-error/15 text-error' : 'bg-success/20 text-success'">{{ c.blocked ? 'Blocked' : 'Active' }}</span></td>
          </tr>
        } @empty {
          <tr><td colspan="6" class="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">No customers found.</td></tr>
        }
      </tbody></table></div>
  </div>
  @if (api.accLastPage() > 1) {
    <div class="flex items-center justify-between mt-gutter-md font-body text-body-sm">
      <span>Page {{ api.accPage() }} of {{ api.accLastPage() }}</span>
      <div class="flex gap-gutter-sm">
        <button type="button" class="abtn disabled:opacity-40" [disabled]="api.accPage() <= 1" (click)="loadAccounts(api.accPage() - 1)">Previous</button>
        <button type="button" class="abtn disabled:opacity-40" [disabled]="api.accPage() >= api.accLastPage()" (click)="loadAccounts(api.accPage() + 1)">Next</button>
      </div>
    </div>
  }
}

<app-confirm-dialog [(open)]="dlg" [title]="dlgTitle()" [message]="dlgMsg()" confirmLabel="Delete" [danger]="true" (confirmed)="runPending()" />`,
})
export class AdminUsers {
  api = inject(AdminUsersApi);
  private auth = inject(AdminAuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  fdatetime = fdatetime;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';

  tabs = computed(() => [
    ...(this.auth.can('users.manage') ? [{ key: 'staff', label: 'Staff' }, { key: 'roles', label: 'Roles & permissions' }] : []),
    ...(this.auth.can('customers.view') ? [{ key: 'customers', label: 'Customers' }] : []),
    ...(this.auth.can('audit.view') ? [{ key: 'activity', label: 'Activity logs' }] : []),
  ]);
  private qp = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  tab = computed(() => {
    const t = this.qp().get('tab') ?? '';
    const keys = this.tabs().map(x => x.key);
    return keys.includes(t) ? t : (keys[0] ?? 'none');
  });
  go(t: string) {
    this.notice.set('');
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab: t === 'staff' ? null : t }, queryParamsHandling: 'merge' });
  }

  notice = signal(''); isError = signal(false); busy = signal(false);
  private say(err: string | null, ok: string) { this.isError.set(!!err); this.notice.set(err ?? ok); }
  errMsg = computed(() => {
    const t = this.tab();
    return t === 'staff' ? (this.api.staffError() || this.api.rolesError()) : t === 'roles' ? this.api.rolesError() : t === 'customers' ? this.api.accountsError() : t === 'activity' ? this.api.logsError() : '';
  });

  constructor() {
    effect(() => {
      const t = this.tab();
      untracked(() => {
        if (t === 'staff') { this.api.loadStaff(); this.api.loadRoles(); }
        else if (t === 'roles') this.api.loadRoles();
        else if (t === 'customers') this.loadAccounts(1);
        else if (t === 'activity') this.loadLogs(1);
      });
    });
    effect(() => {
      const r = this.role();
      untracked(() => this.perms.set(r ? [...r.permissions] : []));
    });
  }

  // staff
  iName = signal(''); iEmail = signal(''); iPass = signal(''); iRole = signal('');
  assignable = computed(() => this.api.roles().filter(r => !r.locked));
  newRole = computed(() => this.iRole() || (this.assignable()[0]?.name ?? ''));
  isMe(s: StaffRow) { return s.id === this.auth.user()?.id; }
  roleLabel(name: string) { return this.api.roles().find(r => r.name === name)?.label ?? name; }
  async invite() {
    this.busy.set(true);
    const err = await this.api.invite(this.iName(), this.iEmail(), this.iPass(), this.newRole());
    this.busy.set(false);
    this.say(err, 'Staff account created. They can sign in at /admin/login with this email and password.');
    if (!err) { this.iName.set(''); this.iEmail.set(''); this.iPass.set(''); }
  }
  async changeRole(s: StaffRow, ev: Event) {
    const el = ev.target as HTMLSelectElement;
    const err = await this.api.setRole(s.id, el.value);
    if (err) el.value = s.role ?? '';
    this.say(err, s.name + ' is now ' + this.roleLabel(el.value) + '.');
  }
  async toggle(s: StaffRow) {
    const err = await this.api.setActive(s.id, !s.active);
    this.say(err, s.name + (s.active ? ' is switched off and signed out.' : ' is active again.'));
  }

  // roles
  selName = signal(''); perms = signal<string[]>([]);
  rName = signal(''); rDesc = signal('');
  groups = computed(() => permGroups(this.api.permissions()));
  role = computed(() => this.api.roles().find(r => r.name === this.selName()) ?? this.api.roles()[0]);
  locked = computed(() => !!this.role()?.locked);
  pick(name: string) { this.selName.set(name); }
  has(k: string) { return this.perms().includes(k); }
  togglePerm(k: string) { this.perms.update(l => (l.includes(k) ? l.filter(x => x !== k) : [...l, k])); }
  async savePerms() {
    const r = this.role(); if (!r) return;
    this.say(await this.api.saveRole(r.name, this.perms()), 'Permissions saved for ' + r.label + '.');
  }
  async addRole() {
    const r = await this.api.createRole(this.rName(), this.rDesc());
    this.say(r.error, 'Role created. Tick its permissions and save.');
    if (!r.error) { this.rName.set(''); this.rDesc.set(''); if (r.name) this.selName.set(r.name); }
  }
  dlg = signal(false); dlgTitle = signal(''); dlgMsg = signal('');
  askDelete() {
    const r = this.role(); if (!r) return;
    this.dlgTitle.set('Delete role?'); this.dlgMsg.set('Delete ' + r.label + '? This cannot be undone.'); this.dlg.set(true);
  }
  async runPending() {
    const r = this.role(); if (!r) return;
    const err = await this.api.deleteRole(r.name);
    this.say(err, 'Role deleted.');
    if (!err) this.selName.set('');
  }

  // activity
  openCustomer(id: number) { this.router.navigate(['/admin/customers'], { queryParams: { id } }); }
  aq = signal('');
  private atimer: ReturnType<typeof setTimeout> | null = null;
  loadAccounts(page: number) { return this.api.loadAccounts({ search: this.aq(), page }); }
  onAccSearch(v: string) {
    this.aq.set(v);
    if (this.atimer) clearTimeout(this.atimer);
    this.atimer = setTimeout(() => this.loadAccounts(1), 350);
  }

  mod = signal('all'); q = signal('');
  private timer: ReturnType<typeof setTimeout> | null = null;
  loadLogs(page: number) { return this.api.loadLogs({ module: this.mod(), search: this.q(), page }); }
  onMod(v: string) { this.mod.set(v); this.loadLogs(1); }
  onSearch(v: string) {
    this.q.set(v);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.loadLogs(1), 350);
  }
  exportCsv() {
    const rows = [['Time', 'Staff', 'Role', 'Module', 'Action'], ...this.api.logs().map(l => [fdatetime(l.at), l.staff, l.role, l.module, l.action])];
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'activity-log.csv'; a.click(); URL.revokeObjectURL(url);
  }
}
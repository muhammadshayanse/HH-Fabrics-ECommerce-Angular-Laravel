import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminSystem, PERM_GROUPS, Staff } from '../../../core/services/admin-system';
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

<div class="flex gap-1 border-b border-light-outline-variant mb-gutter-xl overflow-x-auto admin-scroll" role="tablist">
  @for (t of tabs; track t.key) {
    <button type="button" role="tab" [attr.aria-selected]="tab() === t.key" (click)="go(t.key)"
      class="px-gutter-lg h-11 shrink-0 font-label text-label-md border-b-2 -mb-px transition-colors"
      [class]="tab() === t.key ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant'">{{ t.label }}</button>
  }
</div>

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'" role="status">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

@if (tab() === 'staff') {
  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
      <h2 class="font-headline text-title-lg">Invite staff member</h2>
      <div><label [class]="lbl">Name</label><input type="text" [value]="iName()" (input)="iName.set($any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Email</label><input type="email" [value]="iEmail()" (input)="iEmail.set($any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Role</label>
        <select (change)="iRole.set($any($event.target).value)" [class]="inp">
          @for (r of sys.roles(); track r.id) { <option [value]="r.id" [selected]="r.id === iRole()">{{ r.name }}</option> }
        </select></div>
      <button type="button" (click)="invite()" class="h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Send invite</button>
    </section>

    <div class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
      <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[640px] text-left">
        <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
          <th class="px-gutter-lg py-gutter-sm">Name</th><th class="px-gutter-lg py-gutter-sm">Role</th><th class="px-gutter-lg py-gutter-sm">Status</th><th></th></tr></thead>
        <tbody>
          @for (s of sys.staff(); track s.id) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ s.name }}<span class="block font-body text-body-sm text-light-on-surface-variant">{{ s.email }}</span></td>
              <td class="px-gutter-lg py-gutter-md">
                <select (change)="changeRole(s, $event)" [attr.aria-label]="'Role for ' + s.name" class="h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-sm">
                  @for (r of sys.roles(); track r.id) { <option [value]="r.id" [selected]="r.id === s.roleId">{{ r.name }}</option> }
                </select></td>
              <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase"
                [class]="s.status === 'active' ? 'bg-success/20 text-success' : s.status === 'invited' ? 'bg-taupe-gold/30 text-light-primary' : 'bg-error/15 text-error'">{{ s.status === 'off' ? 'Off' : s.status }}</span></td>
              <td class="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                <button type="button" (click)="toggle(s)" class="abtn" [class.abtn-danger]="s.status === 'active' || s.status === 'invited'">
                  {{ s.status === 'invited' ? 'Cancel invite' : s.status === 'active' ? 'Switch off' : 'Switch on' }}</button></td>
            </tr>
          }
        </tbody></table></div>
    </div>
  </div>
}

@if (tab() === 'roles') {
  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm h-fit">
      <h2 class="font-headline text-title-lg">Roles</h2>
      @for (r of sys.roles(); track r.id) {
        <button type="button" (click)="pick(r.id)" [attr.aria-pressed]="selId() === r.id"
          class="text-left p-gutter-sm rounded-sm border font-body text-body-sm transition-colors"
          [class]="selId() === r.id ? 'border-light-primary bg-light-primary-container' : 'border-light-outline-variant hover:border-light-primary'">
          <span class="font-label text-label-md block">{{ r.name }}</span><span class="text-light-on-surface-variant">{{ r.description || 'No description' }}</span></button>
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
        <h2 class="font-headline text-title-lg">Permissions: {{ role()?.name }}</h2>
        <div class="flex gap-gutter-sm">
          @if (!locked()) {
            <button type="button" (click)="askDelete()" class="px-gutter-lg h-10 rounded-sm border border-light-outline-variant font-label text-label-md text-error hover:border-error">Delete role</button>
            <button type="button" (click)="savePerms()" class="px-gutter-lg h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Save permissions</button>
          }
        </div>
      </div>
      @if (locked()) { <p class="font-body text-body-sm text-light-on-surface-variant">The Owner role always has full access and cannot be changed.</p> }
      <div class="grid sm:grid-cols-2 gap-gutter-lg">
        @for (g of groups; track g.group) {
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
    <select (change)="mod.set($any($event.target).value)" aria-label="Filter by module" class="h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
      <option value="all" [selected]="mod() === 'all'">All modules</option>
      @for (m of modules(); track m) { <option [value]="m" [selected]="mod() === m">{{ m }}</option> }
    </select>
    <input type="search" [value]="q()" (input)="q.set($any($event.target).value)" placeholder="Search staff or action" aria-label="Search activity" class="h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md w-full sm:w-72">
  </div>
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[720px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Time</th><th class="px-gutter-lg py-gutter-sm">Staff</th><th class="px-gutter-lg py-gutter-sm">Module</th><th class="px-gutter-lg py-gutter-sm">Action</th></tr></thead>
      <tbody>
        @for (l of filtered(); track l.id) {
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
}

<app-confirm-dialog [(open)]="dlg" [title]="dlgTitle()" [message]="dlgMsg()" confirmLabel="Delete" [danger]="true" (confirmed)="runPending()" />`,
})
export class AdminUsers {
  sys = inject(AdminSystem);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  fdatetime = fdatetime;
  groups = PERM_GROUPS;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';
  tabs = [{ key: 'staff', label: 'Staff' }, { key: 'roles', label: 'Roles & permissions' }, { key: 'activity', label: 'Activity logs' }];

  private qp = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  tab = computed(() => { const t = this.qp().get('tab'); return t === 'roles' || t === 'activity' ? t : 'staff'; });
  go(t: string) {
    this.notice.set('');
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab: t === 'staff' ? null : t }, queryParamsHandling: 'merge' });
  }

  notice = signal(''); isError = signal(false);
  private say(err: string | null, ok: string) { this.isError.set(!!err); this.notice.set(err ?? ok); }

  // staff
  iName = signal(''); iEmail = signal(''); iRole = signal('dispatch');
  invite() {
    const err = this.sys.invite(this.iName(), this.iEmail(), this.iRole());
    this.say(err, 'Invite recorded. The staff member will appear as Invited.');
    if (!err) { this.iName.set(''); this.iEmail.set(''); }
  }
  changeRole(s: Staff, ev: Event) {
    const el = ev.target as HTMLSelectElement;
    const err = this.sys.setRole(s.id, el.value);
    if (err) el.value = s.roleId;
    this.say(err, s.name + ' is now ' + this.sys.roleName(el.value) + '.');
  }
  toggle(s: Staff) { this.say(this.sys.toggleStaff(s.id), 'Updated ' + s.name + '.'); }

  // roles
  selId = signal('owner'); perms = signal<string[]>([]);
  rName = signal(''); rDesc = signal('');
  role = computed(() => this.sys.roles().find(r => r.id === this.selId()));
  locked = computed(() => !!this.role()?.locked);
  constructor() { this.pick('owner'); }
  pick(id: string) { this.selId.set(id); this.perms.set([...(this.sys.roles().find(r => r.id === id)?.perms ?? [])]); }
  has(k: string) { return this.perms().includes(k); }
  togglePerm(k: string) { this.perms.update(l => (l.includes(k) ? l.filter(x => x !== k) : [...l, k])); }
  savePerms() { this.say(this.sys.savePerms(this.selId(), this.perms()), 'Permissions saved.'); }
  addRole() {
    const err = this.sys.addRole(this.rName(), this.rDesc());
    this.say(err, 'Role created. Tick its permissions and save.');
    if (!err) { this.rName.set(''); this.rDesc.set(''); const r = this.sys.roles(); this.pick(r[r.length - 1].id); }
  }
  dlg = signal(false); dlgTitle = signal(''); dlgMsg = signal('');
  askDelete() {
    const r = this.role(); if (!r) return;
    this.dlgTitle.set('Delete role?'); this.dlgMsg.set('Delete ' + r.name + '? This cannot be undone.'); this.dlg.set(true);
  }
  runPending() {
    const r = this.role(); if (!r) return;
    const err = this.sys.removeRole(r.id);
    this.say(err, 'Role deleted.');
    if (!err) this.pick('owner');
  }

  // activity
  mod = signal('all'); q = signal('');
  modules = computed(() => [...new Set(this.sys.logs().map(l => l.module))].sort());
  filtered = computed(() => {
    const q = this.q().trim().toLowerCase(), m = this.mod();
    return this.sys.logs().filter(l => (m === 'all' || l.module === m) && (!q || (l.staff + ' ' + l.action).toLowerCase().includes(q))).slice(0, 200);
  });
  exportCsv() {
    const rows = [['Time', 'Staff', 'Role', 'Module', 'Action'], ...this.filtered().map(l => [fdatetime(l.at), l.staff, l.role, l.module, l.action])];
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'activity-log.csv'; a.click(); URL.revokeObjectURL(url);
  }
}
import { useId, useRef, useState } from "react";
import { Line } from "../Icon";
import { Sheet } from "../Sheet";
import type { PlatformCopy } from "./copy";
import { Barred, Face, firstName, PERM_SIGN, roleText, SIGN, SwitchRow, teamText } from "./parts";
import type { Member, Perm, Role, Staff, Team } from "./staff.ts";
import * as S from "./staff.ts";

export type Seat = { tab: "members" | "roles" | "teams"; role: number };
export const TEAM_TABS: Seat["tab"][] = ["members", "roles", "teams"];

type Props = {
  p: PlatformCopy;
  staff: Staff;
  seat: Seat;
  onSeat: (s: Seat) => void;
  /** Recebe a equipe nova. Quem recusa uma mudança que tranca todo mundo é a plataforma. */
  onStaff: (s: Staff) => void;
  onRemove: (m: Member) => void;
  onEnter: (member: number) => void;
};

export function TeamScreen({ p, staff, seat, onSeat, onStaff, onRemove, onEnter }: Props) {
  const t = p.staff;
  const locked = !S.can(staff, "team");
  const [adding, setAdding] = useState(false);
  const count = { members: staff.members.length, roles: staff.roles.length, teams: staff.teams.length };
  const add = () => {
    if (seat.tab !== "roles") return setAdding(true);
    // O cargo novo já abre para receber nome e permissões.
    const next = S.addRole(staff, freeName(t.add.roles, staff.roles.map((r) => roleText(p, r)[0])));
    onStaff(next);
    onSeat({ tab: "roles", role: next.roles[next.roles.length - 1].id });
  };
  return (
    <div className="crew">
      <header className="crew-top">
        <div className="crew-tabs" role="group" aria-label={p.tabs.team}>
          {TEAM_TABS.map((k) => (
            <button key={k} type="button" aria-pressed={k === seat.tab} onClick={() => onSeat({ ...seat, tab: k })}>
              {t.tabs[k]} <b>{count[k]}</b>
            </button>
          ))}
        </div>
        <button type="button" className="act act--main" disabled={locked} onClick={add}>
          <Line d={locked ? SIGN.lock : SIGN.plus} size={22} />
          {t.add[seat.tab]}
        </button>
      </header>
      <Barred p={p} staff={staff} perms={["team"]} />
      {seat.tab === "members" && <Members {...{ p, staff, locked, onStaff, onRemove, onEnter }} />}
      {seat.tab === "roles" && <Roles {...{ p, staff, locked, seat, onSeat, onStaff, onEnter }} />}
      {seat.tab === "teams" && <Teams {...{ p, staff, locked, onStaff }} />}
      {adding && seat.tab === "members" && <NewMember p={p} staff={staff} onStaff={onStaff} onClose={() => setAdding(false)} />}
      {adding && seat.tab === "teams" && <TeamForm p={p} staff={staff} parent={null} onStaff={onStaff} onClose={() => setAdding(false)} />}
    </div>
  );
}

const freeName = (name: string, all: string[]) => {
  let free = name;
  for (let n = 2; all.includes(free); n++) free = `${name} ${n}`;
  return free;
};

// ---- Membros
function Members({ p, staff, locked, onStaff, onRemove, onEnter }: Omit<Props, "seat" | "onSeat"> & { locked: boolean }) {
  const t = p.staff;
  const [leaving, setLeaving] = useState<Member | null>(null);
  return (
    <>
      <ul className="members">
        {staff.members.map((m) => {
          const role = S.roleOf(staff, m.id);
          const me = m.id === staff.me;
          const teams = S.teamsOf(staff, m.id);
          return (
            <li key={m.id} className="card member">
              <Face name={m.name} tone={m.tone} size={56} />
              <div className="member-who">
                <h3>
                  {m.name} {me && <span className="you">{t.you}</span>}
                </h3>
                <p>
                  @{m.user}
                  {teams.length > 0 && <span> · {teams.map((x) => teamText(p, x)[0]).join(", ")}</span>}
                </p>
              </div>
              <PermStrip p={p} role={role} />
              <RoleSelect p={p} staff={staff} value={m.role} label={t.roleFor(m.name)} disabled={locked} onChange={(r) => onStaff(S.patchMember(staff, m.id, { role: r }))} />
              {!me && (
                <div className="member-acts">
                  <button type="button" className="act" onClick={() => onEnter(m.id)}>
                    {t.enterAs} {firstName(m.name)}
                  </button>
                  <button type="button" className="act act--icon" aria-label={`${t.remove}: ${m.name}`} disabled={locked} onClick={() => setLeaving(m)}>
                    <Line d={SIGN.bin} size={22} />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <ul className="legend" aria-hidden="true">
        {S.PERMS.map((x) => (
          <li key={x}>
            <Line d={PERM_SIGN[x]} size={19} />
            {t.perms[x][0]}
          </li>
        ))}
      </ul>
      {leaving && (
        <Sheet title={t.removeAsk(leaving.name)} onClose={() => setLeaving(null)}>
          {(close) => (
            <>
              <p>{t.removeText}</p>
              <footer>
                <button type="button" className="act" onClick={close}>
                  {p.cancel}
                </button>
                <button
                  type="button"
                  className="act act--end"
                  onClick={() => {
                    close();
                    onRemove(leaving);
                  }}
                >
                  {t.remove}
                </button>
              </footer>
            </>
          )}
        </Sheet>
      )}
    </>
  );
}

/** As oito permissões num relance: aceso pode, apagado não pode. */
const PermStrip = ({ p, role }: { p: PlatformCopy; role: Role | undefined }) => {
  const on = S.PERMS.filter((x) => S.has(role, x));
  return (
    <div className="strip" title={p.staff.count(on.length, S.PERMS.length)}>
      <span className="only-reader">{on.map((x) => p.staff.perms[x][0]).join(", ") || p.staff.count(0, S.PERMS.length)}</span>
      {S.PERMS.map((x) => (
        <i key={x} className={on.includes(x) ? "on" : ""} style={on.includes(x) ? { background: role!.tone } : undefined}>
          <Line d={PERM_SIGN[x]} size={17} />
        </i>
      ))}
    </div>
  );
};

const RoleSelect = ({ p, staff, value, label, disabled, onChange }: { p: PlatformCopy; staff: Staff; value: number; label: string; disabled?: boolean; onChange: (role: number) => void }) => (
  <span className="pick" style={{ "--tone": staff.roles.find((r) => r.id === value)?.tone } as React.CSSProperties}>
    <select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))}>
      {staff.roles.map((r) => (
        <option key={r.id} value={r.id}>
          {roleText(p, r)[0]}
        </option>
      ))}
    </select>
  </span>
);

function NewMember({ p, staff, onStaff, onClose }: Pick<Props, "p" | "staff" | "onStaff"> & { onClose: () => void }) {
  const t = p.staff;
  const [name, setName] = useState("");
  const [role, setRole] = useState((staff.roles.find((r) => S.has(r, "reply") && !S.has(r, "team")) ?? staff.roles[0]).id);
  const [tried, setTried] = useState(false);
  const bad = tried && !S.isName(name) ? t.nameRule : "";
  return (
    <Sheet title={t.add.members} onClose={onClose}>
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!S.isName(name)) return;
            onStaff(S.addMember(staff, name, role));
            close();
          }}
        >
          <Field label={t.name} value={name} max={S.NAME.max} error={bad} onChange={setName} />
          <div className="field">
            <span>{t.role}</span>
            <RoleSelect p={p} staff={staff} value={role} label={t.role} onChange={setRole} />
          </div>
          <PermStrip p={p} role={staff.roles.find((r) => r.id === role)} />
          <footer>
            <button type="button" className="act" onClick={close}>
              {p.cancel}
            </button>
            <button type="submit" className="act act--main">
              {t.add.members}
            </button>
          </footer>
        </form>
      )}
    </Sheet>
  );
}

export function Field({ label, value, max, error, disabled, onChange, onBlur }: { label: string; value: string; max: number; error?: string; disabled?: boolean; onChange: (v: string) => void; onBlur?: () => void }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} maxLength={max} disabled={disabled} autoComplete="off" aria-invalid={!!error} aria-describedby={error ? `${id}e` : undefined} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />
      {error && (
        <small id={`${id}e`} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

/** Campo que vale na hora. Quem sai dele com um nome curto demais fica com o nome que estava lá. */
export function LiveField({ label, value, max, disabled, onChange }: { label: string; value: string; max: number; disabled?: boolean; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const before = useRef(value);
  return (
    <Field
      label={label}
      value={draft ?? value}
      max={max}
      disabled={disabled}
      onChange={(v) => {
        if (draft === null) before.current = value;
        setDraft(v);
        if (S.clean(v)) onChange(S.clean(v));
      }}
      onBlur={() => {
        if (draft !== null && !S.isName(draft)) onChange(before.current);
        setDraft(null);
      }}
    />
  );
}

// ---- Cargos
function Roles({ p, staff, locked, seat, onSeat, onStaff, onEnter }: Omit<Props, "onRemove"> & { locked: boolean }) {
  const t = p.staff;
  const role = staff.roles.find((r) => r.id === seat.role) ?? staff.roles[0];
  const [name, about] = roleText(p, role);
  const people = S.peopleIn(staff, role.id);
  return (
    <div className="roles">
      <ul className="role-list">
        {staff.roles.map((r) => (
          <li key={r.id}>
            <button type="button" className="role" aria-pressed={r.id === role.id} style={{ "--tone": r.tone } as React.CSSProperties} onClick={() => onSeat({ ...seat, role: r.id })}>
              <b>{roleText(p, r)[0]}</b>
              <small>{t.count(S.PERMS.filter((x) => S.has(r, x)).length, S.PERMS.length)}</small>
              <span className="role-faces">
                {S.peopleIn(staff, r.id)
                  .slice(0, 5)
                  .map((m) => (
                    <Face key={m.id} name={m.name} tone={m.tone} size={30} />
                  ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="card role-card" key={role.id} style={{ "--tone": role.tone } as React.CSSProperties}>
        <div className="role-head">
          <LiveField label={t.name} value={name} max={S.NAME.max} disabled={locked} onChange={(v) => onStaff(S.patchRole(staff, role.id, { name: v === t.roles[role.id]?.[0] ? undefined : v }))} />
          <Field label={t.about} value={about} max={80} disabled={locked} onChange={(v) => onStaff(S.patchRole(staff, role.id, { about: v === t.roles[role.id]?.[1] ? undefined : v }))} />
        </div>
        {S.GROUPS.map((group, g) => (
          <fieldset key={g} className="perms" data-tour={g === 0 ? "roles" : undefined}>
            <legend>{t.groups[g]}</legend>
            {group.map((x: Perm) => (
              <SwitchRow
                key={x}
                on={S.has(role, x)}
                label={t.perms[x][0]}
                hint={S.needsView(role, x) ? t.needsView : t.perms[x][1]}
                disabled={locked || S.needsView(role, x)}
                onChange={(on) => onStaff(S.allow(staff, role.id, x, on))}
                sign={
                  <span className="perm-sign">
                    <Line d={PERM_SIGN[x]} />
                  </span>
                }
              />
            ))}
          </fieldset>
        ))}
        <div className="role-people">
          <h3>{t.whoHas}</h3>
          {!people.length && <p>{t.nobody}</p>}
          <ul>
            {people.map((m) => (
              <li key={m.id}>
                <Face name={m.name} tone={m.tone} size={40} />
                <b>{m.name}</b>
                {m.id === staff.me ? (
                  <span className="you">{t.you}</span>
                ) : (
                  <button type="button" className="act" onClick={() => onEnter(m.id)}>
                    {t.enterAs} {firstName(m.name)}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {!locked && (
            <div className="role-end">
              <button type="button" className="act" disabled={people.length > 0} onClick={() => onStaff(S.removeRole(staff, role.id))}>
                <Line d={SIGN.bin} size={20} />
                {t.deleteRole}
              </button>
              {people.length > 0 && <p>{t.roleUsed}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- Times
function Teams({ p, staff, locked, onStaff }: Pick<Props, "p" | "staff" | "onStaff"> & { locked: boolean }) {
  const t = p.staff;
  const [form, setForm] = useState<{ team?: Team; parent: number | null } | null>(null);
  const branch = (parent: number | null) => {
    const all = S.childrenOf(staff, parent);
    if (!all.length) return null;
    return (
      <ul className={parent === null ? "tree" : undefined}>
        {all.map((x) => {
          const [name, about] = teamText(p, x);
          const people = staff.members.filter((m) => x.people.includes(m.id));
          return (
            <li key={x.id}>
              <div className="card squad">
                <div>
                  <h3>{name}</h3>
                  <p>{about}</p>
                </div>
                <div className="squad-people">
                  {people.map((m) => (
                    <span key={m.id}>
                      <Face name={m.name} tone={m.tone} size={32} />
                      {firstName(m.name)}
                    </span>
                  ))}
                  {!people.length && <p>{t.empty}</p>}
                </div>
                <div className="squad-acts">
                  <button type="button" className="act" aria-label={`${t.edit}: ${name}`} disabled={locked} onClick={() => setForm({ team: x, parent: x.parent })}>
                    <Line d={SIGN.pen} size={20} />
                    {t.edit}
                  </button>
                  <button type="button" className="act" aria-label={`${t.sub}: ${name}`} disabled={locked} onClick={() => setForm({ parent: x.id })}>
                    <Line d={SIGN.plus} size={20} />
                    {t.sub}
                  </button>
                </div>
              </div>
              {branch(x.id)}
            </li>
          );
        })}
      </ul>
    );
  };
  return (
    <>
      {branch(null)}
      {form && <TeamForm p={p} staff={staff} team={form.team} parent={form.parent} onStaff={onStaff} onClose={() => setForm(null)} />}
    </>
  );
}

function TeamForm({ p, staff, team, parent: from, onStaff, onClose }: Pick<Props, "p" | "staff" | "onStaff"> & { team?: Team; parent: number | null; onClose: () => void }) {
  const t = p.staff;
  const [was, wasAbout] = team ? teamText(p, team) : ["", ""];
  const [name, setName] = useState(was);
  const [about, setAbout] = useState(wasAbout);
  const [parent, setParent] = useState(from);
  const [people, setPeople] = useState(team?.people ?? []);
  const [tried, setTried] = useState(false);
  const taken = staff.teams.some((x) => x.id !== team?.id && teamText(p, x)[0].toLowerCase() === S.clean(name).toLowerCase());
  const wrong = !S.isName(name) ? t.nameRule : taken ? t.taken : "";
  return (
    <Sheet title={team ? t.editTeam : from === null ? t.add.teams : t.sub} onClose={onClose}>
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (wrong) return;
            // O que não mudou continua seguindo o idioma da tela.
            onStaff(S.saveTeam(staff, team?.id ?? null, { name: team && S.clean(name) === was ? team.name : S.clean(name), about: team && about === wasAbout ? team.about : about.trim(), parent, people }));
            close();
          }}
        >
          <Field label={t.name} value={name} max={S.NAME.max} error={tried ? wrong : ""} onChange={setName} />
          <Field label={t.about} value={about} max={80} onChange={setAbout} />
          <label className="field">
            <span>{t.parent}</span>
            <span className="pick">
              <select value={parent ?? ""} onChange={(e) => setParent(e.target.value === "" ? null : Number(e.target.value))}>
                <option value="">{t.noParent}</option>
                {S.parentsFor(staff, team?.id ?? null).map((x) => (
                  <option key={x.id} value={x.id}>
                    {teamText(p, x)[0]}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <fieldset className="field">
            <legend>{t.people}</legend>
            <div className="chips">
              {staff.members.map((m) => (
                <button key={m.id} type="button" className="chip" aria-pressed={people.includes(m.id)} onClick={() => setPeople((all) => (all.includes(m.id) ? all.filter((x) => x !== m.id) : [...all, m.id]))}>
                  <Face name={m.name} tone={m.tone} size={26} />
                  {firstName(m.name)}
                </button>
              ))}
            </div>
          </fieldset>
          <footer>
            {team && (
              <button
                type="button"
                className="act act--end"
                onClick={() => {
                  onStaff(S.removeTeam(staff, team.id));
                  close();
                }}
              >
                {t.deleteTeam}
              </button>
            )}
            <button type="button" className="act" onClick={close}>
              {p.cancel}
            </button>
            <button type="submit" className="act act--main">
              {team ? p.save : p.create}
            </button>
          </footer>
        </form>
      )}
    </Sheet>
  );
}

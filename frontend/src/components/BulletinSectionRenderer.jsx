import BrandLogo from "./BrandLogo";
import LinkText from "./LinkText";
import SafeHtml from "./SafeHtml";
import { normalizeLinkUrl } from "../utils/linkUtils";

function renderLinesList(raw) {
  const lines = String(raw || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  if (!lines.length) return null;
  return (
    <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-slate-700">
      {lines.map((line, idx) => (
        <li key={idx}>
          <LinkText text={line} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Shared publication-grade A4 section renderer for both Bulletin Studio (live proof/preview)
 * and Published Editions (archived immutable editions).
 */
export default function BulletinSectionRenderer({
  section,
  allSections = [],
  issue = {},
  recordLookup = null,
  directoryMembers = [],
}) {
  const resolveRecord = (item) => {
    if (item?.record) return item.record;
    if (recordLookup && item?.kind && item?.id) {
      return recordLookup[`${item.kind}:${item.id}`] || null;
    }
    return null;
  };

  const placedByKind = (kind) => {
    const out = [];
    for (const sec of allSections) {
      for (const item of sec.items || []) {
        if (item.kind === kind) {
          const rec = resolveRecord(item);
          if (rec) out.push({ item, rec });
        }
      }
    }
    return out;
  };

  const allArticles = placedByKind("articles");
  const allSessions = placedByKind("sessions");
  const allGlobal = placedByKind("global");
  const allIndian = placedByKind("indian");

  // Cover Page
  if (section.type === "Cover Page") {
    return (
      <div className="flex min-h-[340px] flex-col justify-between py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="rounded-xl bg-white/95 px-4 py-2.5 shadow">
            <BrandLogo />
          </div>
          <span className="rounded-full border border-[#aee5d5]/40 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#aee5d5]">
            {issue.ref_code || `BLQ-${issue.id || ""}`} · {issue.revision_code || "R01"}
          </span>
        </div>

        <div className="my-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#aee5d5]">
            QUALITY LEARNERS™ BULLETIN · ISSUE {issue.issue_number || issue.id || ""}
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-white">
            {issue.theme || section.title}
          </h2>
          {issue.editorial_theme && (
            <p className="mt-1.5 text-sm font-medium text-[#aee5d5]">{issue.editorial_theme}</p>
          )}
          <p className="mt-2 text-base text-slate-200">{issue.bulletin_title}</p>
          {issue.cover_message && (
            <p className="mt-4 max-w-2xl text-sm text-[#aee5d5]">{issue.cover_message}</p>
          )}
          <p className="mt-3 text-xs font-semibold text-slate-300">
            {issue.pub_month} {issue.pub_year}
            {issue.planned_date ? ` · Scheduled Issue Date: ${String(issue.planned_date).slice(0, 10)}` : ""}
          </p>
        </div>

        <div className="border-t border-white/15 pt-3 text-[11px] tracking-wider text-slate-300">
          सत्यम् • ज्ञानम् • गुणवत्ता &nbsp;|&nbsp; TRUTH • KNOWLEDGE • EXCELLENCE
        </div>
      </div>
    );
  }

  // Back Cover
  if (section.type === "Back Cover") {
    return (
      <div className="flex min-h-[260px] flex-col justify-between py-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
            Contribute to the Next Issue
          </p>
          <h3 className="mt-2 font-serif text-2xl font-bold text-white">
            {section.title || "Quality Learners™ Bulletin"}
          </h3>
          {section.intro && <p className="mt-2 text-sm text-slate-200">{section.intro}</p>}
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-300">
            {section.text ||
              "The Bulletin welcomes technical write-ups grounded in industry practice and supported by regulatory citation or inspection observation, together with contributions to the Young Professional Corner and Leadership Reflection sections."}
          </p>
        </div>
        <div className="border-t border-white/20 pt-4 text-xs text-[#aee5d5]">
          <p className="font-bold">Quality Learners™ Bulletin</p>
          <p className="mt-1 text-slate-300">
            A professional knowledge platform dedicated to advancing pharmaceutical excellence through shared learning, regulatory intelligence and community-driven quality culture.
          </p>
          <p className="mt-2 font-semibold text-white">
            सत्यम् • ज्ञानम् • गुणवत्ता &nbsp;|&nbsp; Truth • Knowledge • Excellence
          </p>
        </div>
      </div>
    );
  }

  // About This Issue
  if (section.type === "About This Issue") {
    const fdaCount = allGlobal.length;
    const indianCount = allIndian.length;
    const sessCount = allSessions.length;
    const artCount = allArticles.length;
    const metaRows = [
      ["Publication", "Quality Learners™ Bulletin"],
      ["Issue", `Issue ${issue.issue_number || issue.id || ""} · ${issue.ref_code || ""} · ${issue.revision_code || "R01"}`],
      ["Date of issue", issue.planned_date ? String(issue.planned_date).slice(0, 10) : `${issue.pub_month || ""} ${issue.pub_year || ""}`],
      ["Editor-in-Chief", issue.chief_name || "—"],
      ["Readership", issue.readership || "Quality, manufacturing, laboratory, regulatory, engineering and leadership professionals"],
      [
        "Evidence base",
        `${fdaCount} FDA case profiles · ${artCount} article/contribution(s) · ${sessCount} session summaries · ${indianCount} Indian regulatory records`,
      ],
      ["Editorial method", issue.editorial_method || "Learn • Un-Learn • Re-Learn™"],
    ];

    return (
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold border-b border-amber-500/60 pb-1.5 text-[#10283f]">
          {section.title}
        </h3>
        {(issue.description || section.intro) && (
          <p className="text-sm text-slate-700">
            <LinkText text={section.intro || issue.description} />
          </p>
        )}
        <table className="w-full border-collapse text-xs">
          <tbody>
            {metaRows.map(([k, v]) => (
              <tr key={k} className="border-b border-slate-200">
                <th className="w-40 bg-slate-50 px-3 py-2 text-left font-bold text-[#10283f]">{k}</th>
                <td className="px-3 py-2 text-slate-700">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {section.text && (
          <div className="text-sm text-slate-700">
            <SafeHtml html={section.text} />
          </div>
        )}
        {issue.disclaimer && (
          <div className="rounded-xl border-l-4 border-amber-500 bg-amber-50/80 p-3.5 text-xs text-slate-700">
            <strong className="text-amber-900">Disclaimer: </strong>
            <LinkText text={issue.disclaimer} />
          </div>
        )}
      </div>
    );
  }

  // Table of Contents
  if (section.type === "Table of Contents") {
    const tocSections = allSections.filter(
      (s) => !["Cover Page", "Table of Contents", "Back Cover"].includes(s.type)
    );
    return (
      <div className="space-y-3">
        <h3 className="font-serif text-xl font-bold border-b border-amber-500/60 pb-1.5 text-[#10283f]">
          {section.title}
        </h3>
        {section.intro && <p className="text-xs italic text-slate-600">{section.intro}</p>}
        <div className="divide-y divide-slate-200 text-sm">
          {tocSections.map((sec, idx) => (
            <div key={sec.key || idx} className="py-2">
              <div className="flex items-baseline justify-between gap-4 font-bold text-[#10283f]">
                <span>{sec.title}</span>
                <span className="font-mono text-xs text-[#087f83]">{sec.pageRef || `§${idx + 1}`}</span>
              </div>
              {(sec.items || []).length > 0 && (
                <ul className="mt-1 space-y-0.5 pl-4 text-xs text-slate-600">
                  {sec.items.map((it, j) => (
                    <li key={j}>
                      {it.ref ? <span className="font-mono text-[#087f83]">{it.ref} · </span> : null}
                      {it.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Appendix A — Case Reference Index
  if (section.type === "Appendix A — Case Reference Index") {
    const regRows = [...allGlobal, ...allIndian];
    return (
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold border-b border-amber-500/60 pb-1.5 text-[#10283f]">
          {section.title}
        </h3>
        {section.intro && <p className="text-xs text-slate-600">{section.intro}</p>}
        {section.text && (
          <div className="text-sm text-slate-700">
            <SafeHtml html={section.text} />
          </div>
        )}
        {regRows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[#10283f]">
                  <th className="px-3 py-2">Entity / Title</th>
                  <th className="px-3 py-2">Date / Reference</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Supplied Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {regRows.map(({ item, rec }) => (
                  <tr key={`${item.kind}:${rec.id}`}>
                    <td className="px-3 py-2 font-semibold text-[#10283f]">{rec.title_or_company}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {rec.inspection_dates || (rec.event_date ? String(rec.event_date).slice(0, 10) : "—")}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{rec.product_category || rec.legal_status || rec.agency_or_authority}</td>
                    <td className="px-3 py-2">
                      {rec.source_url ? (
                        <a
                          href={normalizeLinkUrl(rec.source_url) || rec.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-blue-600 underline hover:text-blue-800 break-all"
                        >
                          {rec.marcs_cms ? `FDA Warning Letter · ${rec.marcs_cms}` : rec.source_ref || rec.source_url}
                        </a>
                      ) : (
                        <LinkText text={rec.source_ref || "Source link not supplied"} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Appendix C — Editorial and Publication Team
  if (section.type === "Appendix C — Editorial and Publication Team" || section.type === "Editorial Team & Contributors") {
    const advisory = directoryMembers.filter((m) => m.editorial_role === "Advisory Board");
    const pubTeam = directoryMembers.filter(
      (m) => m.editorial_role && !["Advisory Board", "Contributing Author", "Session Speaker"].includes(m.editorial_role)
    );
    return (
      <div className="space-y-5">
        <h3 className="font-serif text-xl font-bold border-b border-amber-500/60 pb-1.5 text-[#10283f]">
          {section.title}
        </h3>
        {section.text && (
          <div className="text-sm text-slate-700">
            <SafeHtml html={section.text} />
          </div>
        )}

        {advisory.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-bold text-[#10283f]">QLB Advisory Board</h4>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100">
                  <th className="px-3 py-2">Section</th>
                  <th className="px-3 py-2">Board Member</th>
                  <th className="px-3 py-2">LinkedIn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {advisory.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2 text-slate-600">{m.specialization || "All"}</td>
                    <td className="px-3 py-2 font-semibold text-[#10283f]">{m.full_name}</td>
                    <td className="px-3 py-2">
                      {m.linkedin_url ? <LinkText text={m.linkedin_url} /> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pubTeam.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-bold text-[#10283f]">QLB Publication Support</h4>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100">
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">Section</th>
                  <th className="px-3 py-2">Member</th>
                  <th className="px-3 py-2">LinkedIn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {pubTeam.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2 text-slate-700">{m.editorial_role}</td>
                    <td className="px-3 py-2 text-slate-600">{m.specialization || "All"}</td>
                    <td className="px-3 py-2 font-semibold text-[#10283f]">{m.full_name}</td>
                    <td className="px-3 py-2">
                      {m.linkedin_url ? <LinkText text={m.linkedin_url} /> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {allArticles.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-bold text-[#10283f]">Contributing Authors in This Issue</h4>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100">
                  <th className="px-3 py-2">Contributor</th>
                  <th className="px-3 py-2">Contribution</th>
                  <th className="px-3 py-2">LinkedIn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allArticles.map(({ rec }) => (
                  <tr key={rec.id}>
                    <td className="px-3 py-2 font-semibold text-[#10283f]">{rec.author_name}</td>
                    <td className="px-3 py-2 text-slate-700">{rec.title}</td>
                    <td className="px-3 py-2">{rec.linkedin_url ? <LinkText text={rec.linkedin_url} /> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {allSessions.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-bold text-[#10283f]">Session Speakers</h4>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100">
                  <th className="px-3 py-2">Speaker</th>
                  <th className="px-3 py-2">Session</th>
                  <th className="px-3 py-2">LinkedIn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allSessions.map(({ rec }) => (
                  <tr key={rec.id}>
                    <td className="px-3 py-2 font-semibold text-[#10283f]">
                      {rec.speaker_name}{rec.session_number ? `, ${rec.session_number}` : ""}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {rec.ref_code} {rec.title}
                    </td>
                    <td className="px-3 py-2">
                      {rec.speaker_linkedin ? <LinkText text={rec.speaker_linkedin} /> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Standard & Linked Sections
  const items = section.items || [];
  const sessionItems = items.filter((it) => it.kind === "sessions").map((it) => resolveRecord(it)).filter(Boolean);
  const globalItems = items.filter((it) => it.kind === "global").map((it) => resolveRecord(it)).filter(Boolean);
  const articleItems = items.filter((it) => it.kind === "articles").map((it) => resolveRecord(it)).filter(Boolean);

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-bold border-b border-amber-500/60 pb-1.5 text-[#10283f]">
        {section.title}
      </h3>
      {section.intro && (
        <p className="italic text-sm opacity-85">
          <LinkText text={section.intro} />
        </p>
      )}
      {section.text && (
        <div className="text-sm text-slate-700">
          <SafeHtml html={section.text} />
        </div>
      )}

      {/* Auto-generated Member Contributions Table 3 Index */}
      {section.type === "Member Contributions" && articleItems.length > 0 && (
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-100 text-[#10283f]">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Contribution</th>
              <th className="px-3 py-2">Author</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {articleItems.map((a, i) => (
              <tr key={a.id}>
                <td className="px-3 py-2 font-mono font-bold text-[#087f83]">{a.ref_code || i + 1}</td>
                <td className="px-3 py-2 font-semibold text-[#10283f]">{a.title}</td>
                <td className="px-3 py-2 text-slate-600">{a.author_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Auto-generated Session Index Table */}
      {section.type === "QL Sunday Learning Journey" && sessionItems.length > 0 && (
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-100 text-[#10283f]">
              <th className="px-3 py-2">Session</th>
              <th className="px-3 py-2">Topic</th>
              <th className="px-3 py-2">Speaker</th>
              <th className="px-3 py-2">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {sessionItems.map((s) => (
              <tr key={s.id}>
                <td className="px-3 py-2 font-mono font-bold text-[#087f83]">{s.ref_code}</td>
                <td className="px-3 py-2 font-semibold text-[#10283f]">{s.title}</td>
                <td className="px-3 py-2 text-slate-600">
                  {s.speaker_name}{s.session_number ? `, ${s.session_number}` : ""}{s.season ? `, ${s.season}` : ""}
                </td>
                <td className="px-3 py-2 text-slate-600">
                  {s.session_date ? String(s.session_date).slice(0, 10) : "—"}
                  {s.is_scheduled_preview ? " (scheduled)" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Auto-generated Global Case Index Table */}
      {section.type === "Global Regulatory Intelligence" && globalItems.length > 0 && (
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-100 text-[#10283f]">
              <th className="px-3 py-2">Company / Entity</th>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Domain</th>
              <th className="px-3 py-2">Principal Regulatory Signal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {globalItems.map((g) => (
              <tr key={g.id}>
                <td className="px-3 py-2 font-semibold text-[#10283f]">{g.title_or_company}</td>
                <td className="px-3 py-2 text-slate-600">
                  {g.inspection_dates || (g.event_date ? String(g.event_date).slice(0, 10) : "—")}
                </td>
                <td className="px-3 py-2 text-slate-600">{g.product_category || "Warning Letter"}</td>
                <td className="px-3 py-2 text-slate-700">{g.regulation_theme || "CGMP Compliance"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Placed Items */}
      {items.length > 0 && (
        <div className="mt-4 space-y-4">
          {items.map((item, idx) => {
            const rec = resolveRecord(item);
            if (!rec) {
              return (
                <div key={idx} className="rounded-lg border border-slate-200 p-3 text-sm">
                  <span className="font-mono text-[11px] font-bold text-[#087f83]">{item.ref}</span>
                  <p className="font-bold">{item.title}</p>
                </div>
              );
            }

            if (item.kind === "articles") {
              return (
                <article key={idx} className="space-y-3 rounded-xl border border-slate-200 p-5">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-[#087f83]">{rec.ref_code}</span>
                    <h4 className="mt-1 font-serif text-xl font-bold text-[#10283f]">{rec.title}</h4>
                    {rec.subtitle && <p className="text-sm font-medium text-slate-600">{rec.subtitle}</p>}
                    <p className="mt-1 text-xs font-semibold text-[#087f83]">
                      {rec.author_name}
                      {rec.designation ? `, ${rec.designation}` : ""}
                      {rec.organization ? ` · ${rec.organization}` : ""}
                    </p>
                  </div>
                  {rec.abstract && (
                    <div className="rounded-lg border-l-4 border-[#087f83] bg-slate-50 p-3 text-xs italic text-slate-700">
                      <LinkText text={rec.abstract} />
                    </div>
                  )}
                  <div className="text-sm text-slate-700">
                    <SafeHtml html={rec.content} />
                  </div>
                  {rec.reference_list && (
                    <div className="border-t border-slate-100 pt-2">
                      <p className="text-[11px] font-bold uppercase text-slate-500">References</p>
                      <p className="mt-1 whitespace-pre-wrap text-xs text-slate-600">
                        <LinkText text={rec.reference_list} />
                      </p>
                    </div>
                  )}
                  {rec.supporting_notes && (
                    <div className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                      <strong>About the author: </strong>
                      <LinkText text={rec.supporting_notes} />
                    </div>
                  )}
                </article>
              );
            }

            if (item.kind === "content") {
              return (
                <div key={idx} className="space-y-2 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[#10283f]">{rec.title}</h4>
                    <span className="font-mono text-[10px] text-slate-400">{rec.ref_code}</span>
                  </div>
                  <div className="text-sm text-slate-700">
                    <SafeHtml html={rec.body} />
                  </div>
                </div>
              );
            }

            if (item.kind === "sessions") {
              return (
                <div key={idx} className="space-y-2.5 rounded-xl border border-slate-200 p-4">
                  <p className="font-mono text-xs font-bold text-[#087f83]">
                    {rec.ref_code} · {rec.title}
                  </p>
                  <p className="text-xs font-semibold text-slate-600">
                    {rec.speaker_name}
                    {rec.session_number ? ` · ${rec.session_number}` : ""}
                    {rec.season ? `, ${rec.season}` : ""}
                    {rec.session_date ? ` · ${String(rec.session_date).slice(0, 10)}` : ""}
                  </p>
                  {rec.is_scheduled_preview ? (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
                      {rec.preview_note || "Scheduled preview material; verify delivery and speaker approval before publication."}
                    </p>
                  ) : null}
                  {rec.key_message && (
                    <p className="text-xs text-slate-700">
                      <strong>Key message:</strong> <LinkText text={rec.key_message} />
                    </p>
                  )}
                  <div className="text-sm text-slate-700">
                    <SafeHtml html={rec.summary} />
                  </div>
                  {(rec.regulatory_learning || rec.reflection) && (
                    <div className="rounded-lg border-l-4 border-[#087f83] bg-slate-50 p-3 text-xs space-y-1.5 text-slate-700">
                      {rec.regulatory_learning && (
                        <p>
                          <strong>Regulatory learning:</strong> <LinkText text={rec.regulatory_learning} />
                        </p>
                      )}
                      {rec.reflection && (
                        <p>
                          <strong>Foundation principle &amp; Leadership reflection:</strong>{" "}
                          <LinkText text={rec.reflection} />
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            }

            if (item.kind === "global") {
              return (
                <div key={idx} className="space-y-2.5 rounded-xl border border-slate-200 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-bold text-[#10283f]">{rec.title_or_company}</h4>
                    <span className="font-mono text-[11px] font-bold text-[#087f83]">{rec.ref_code}</span>
                  </div>
                  <p className="text-slate-600">
                    {rec.product_category || "FDA"} · {rec.inspection_dates || (rec.event_date ? String(rec.event_date).slice(0, 10) : "—")}
                    {rec.marcs_cms ? ` · Case ID: ${rec.marcs_cms}` : ""}
                  </p>
                  <p><strong>Key Observations:</strong> <LinkText text={rec.summary_observations} /></p>
                  {rec.action_taken && <p><strong>FDA Action:</strong> <LinkText text={rec.action_taken} /></p>}
                  {rec.key_learning && <p><strong>Key Learning:</strong> <LinkText text={rec.key_learning} /></p>}
                  {rec.learn_note && <p><strong>Regulatory Learning (Learn):</strong> <LinkText text={rec.learn_note} /></p>}
                  {rec.major_deficiencies && (
                    <div>
                      <strong>Major FDA Deficiencies:</strong>
                      {renderLinesList(rec.major_deficiencies)}
                    </div>
                  )}
                  {rec.expected_action && (
                    <div>
                      <strong>Key Regulatory Expectations:</strong>
                      {renderLinesList(rec.expected_action)}
                    </div>
                  )}
                  {rec.unlearn_note && <p><strong>Un-Learning:</strong> <LinkText text={rec.unlearn_note} /></p>}
                  {rec.relearn_note && <p><strong>Re-Learning:</strong> <LinkText text={rec.relearn_note} /></p>}
                  {rec.proactive_rec && <p><strong>Key Takeaways &amp; QL Reflection:</strong> <LinkText text={rec.proactive_rec} /></p>}
                  {(rec.source_url || rec.source_ref) && (
                    <p>
                      <strong>Read More:</strong>{" "}
                      {rec.source_url ? <LinkText text={rec.source_url} /> : <LinkText text={rec.source_ref} />}
                    </p>
                  )}
                </div>
              );
            }

            if (item.kind === "indian") {
              return (
                <div key={idx} className="space-y-2 rounded-xl border border-slate-200 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-bold text-[#10283f]">{rec.title_or_company}</h4>
                    <span className="font-mono text-[11px] font-bold text-[#087f83]">{rec.ref_code}</span>
                  </div>
                  <p className="text-slate-600">
                    {rec.agency_or_authority} · {rec.legal_status}
                    {rec.contributor_credit ? ` · By ${rec.contributor_credit}` : ""}
                  </p>
                  <p><strong>What changes:</strong> <LinkText text={rec.summary_observations} /></p>
                  {rec.learn_note && <p><strong>Why it is proposed:</strong> <LinkText text={rec.learn_note} /></p>}
                  {rec.impact && <p><strong>Impact:</strong> <LinkText text={rec.impact} /></p>}
                  {rec.expected_action && <p><strong>Steps now:</strong> <LinkText text={rec.expected_action} /></p>}
                  {rec.proactive_rec && <p><strong>Steps after final publication:</strong> <LinkText text={rec.proactive_rec} /></p>}
                  {rec.source_ref && <p><strong>Source Reference:</strong> <LinkText text={rec.source_ref} /></p>}
                  {rec.source_url && <p><strong>Gazette URL:</strong> <LinkText text={rec.source_url} /></p>}
                </div>
              );
            }

            return null;
          })}
        </div>
      )}
    </div>
  );
}

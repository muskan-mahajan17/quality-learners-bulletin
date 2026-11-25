import { useEffect, useMemo, useRef, useState } from "react";

const issueOptions = ["BLQ-006", "ok", "BLQ-004", "BLQ-005"];

const statusOptions = [
  "Draft",
  "Submitted",
  "Under Editorial Screening",
  "Under Technical Review",
  "Under Fact Checking",
  "Awaiting Editor-in-Chief Decision",
  "Revision Requested",
  "Resubmitted",
  "Accepted",
  "Rejected",
  "Deferred",
  "Assigned to Bulletin",
  "Published",
];

const categoryOptions = [
  "Featured Technical Article",
  "Member Contribution",
  "Industry Insight",
  "Scientific Review",
  "Case Study",
  "Regulatory Commentary",
  "Young Professional Corner",
  "Leadership Reflection",
  "Opinion Article",
];

const initialArticles = [
  {
    id: 1,
    title: "Building a Culture of Continuous Quality Improvement · Copy",
    ref: "ART-008",
    author: "Logged-in contributor ka actual name",
    bulletin: "BLQ-006",
    status: "Awaiting Editor-in-Chief Decision",
    revision: 1,
    category: "Featured Technical Article",
  },
  {
    id: 2,
    title: "Building a Culture of Continuous Quality Improvement",
    ref: "ART-007",
    author: "Logged-in contributor ka actual name",
    bulletin: "BLQ-006",
    status: "Revision Requested",
    revision: 2,
    category: "Featured Technical Article",
  },
  {
    id: 3,
    title: "okkkkkkkkk",
    ref: "ART-006",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Submitted",
    revision: 1,
    category: "Member Contribution",
  },
  {
    id: 4,
    title: "Designing clear quality handoffs",
    ref: "ART-001",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Draft",
    revision: 0,
    category: "Featured Technical Article",
    sample: true,
  },
  {
    id: 5,
    title: "Making editorial checklists work",
    ref: "ART-002",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Submitted",
    revision: 1,
    category: "Member Contribution",
    sample: true,
  },
  {
    id: 6,
    title: "A practical approach to learning reviews",
    ref: "ART-003",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Revision Requested",
    revision: 1,
    category: "Industry Insight",
    sample: true,
  },
  {
    id: 7,
    title: "Documenting assumptions in a case review",
    ref: "ART-004",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Awaiting Editor-in-Chief Decision",
    revision: 1,
    category: "Case Study",
    sample: true,
  },
  {
    id: 8,
    title: "Building a reusable learning template",
    ref: "ART-005",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Accepted",
    revision: 1,
    category: "Scientific Review",
    sample: true,
  },
  {
    id: 9,
    title: "Osmolality: Principles, Measurement and Troubleshooting",
    ref: "BLQ004-ART-1",
    author: "Pankaj Kumar Srivastava",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Featured Technical Article",
  },
  {
    id: 10,
    title: "Digital Quality Systems and Data Integrity",
    ref: "BLQ004-ART-2",
    author: "Rajendra N. Dadhich",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Industry Insight",
  },
  {
    id: 11,
    title: "Resilient pharmaceutical supply chains that bend without breaking",
    ref: "BLQ004-ART-3",
    author: "Dr Sanjit Singh Lamba",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Scientific Review",
  },
  {
    id: 12,
    title: "Can We Treat Medicines Like Commodity Products?",
    ref: "BLQ004-ART-4",
    author: "Dr Ashok Omray",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Opinion Article",
  },
  {
    id: 13,
    title: "The Human Side of GMP",
    ref: "BLQ004-ART-5",
    author: "Hari Vayas Bansal",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Member Contribution",
  },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#087f83] focus:ring-4 focus:ring-teal-50";

const emptyForm = {
  ref: "",
  bulletin: "",
  category: "",
  title: "",
  subtitle: "",
  author: "",
  coAuthor: "",
  designation: "",
  organization: "",
  email: "",
  linkedin: "",
  keywords: "",
  abstract: "",
  body: "",
  references: "",
  supportingNotes: "",
  conflictDetails: "",
};

const declarationLabels = [
  "Original work confirmed",
  "Sources attributed",
  "Publication permission confirmed",
  "Conflict of interest declared",
];

function getStatusStyle(status) {
  switch (status) {
    case "Draft":
      return "bg-slate-100 text-slate-600";
    case "Submitted":
    case "Resubmitted":
      return "bg-sky-50 text-sky-700";
    case "Revision Requested":
    case "Deferred":
      return "bg-amber-50 text-amber-700";
    case "Accepted":
    case "Published":
      return "bg-emerald-50 text-emerald-700";
    case "Rejected":
      return "bg-rose-50 text-rose-700";
    case "Awaiting Editor-in-Chief Decision":
      return "bg-violet-50 text-violet-700";
    default:
      return "bg-teal-50 text-teal-700";
  }
}

function getNextArticleRef(articles) {
  const numbers = articles
    .map((article) => Number(article.ref?.match(/^ART-(\d+)$/)?.[1] || 0));

  return `ART-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
}

function ArticleSubmissions({ role }) {
  const [articles, setArticles] = useState(initialArticles);

  const [search, setSearch] = useState("");
  const [issueFilter, setIssueFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const [showArticleForm, setShowArticleForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [declarations, setDeclarations] = useState(
    declarationLabels.map(() => false)
  );
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [autoSaved, setAutoSaved] = useState(false);

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);

  const showNewArticleButton = role === "admin" || role === "author";

  const requiredFieldsComplete =
    Boolean(formData.bulletin && formData.category && formData.title.trim() && formData.author.trim());

  const wordCount = formData.body
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const characterCount = formData.body
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .length;

  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  useEffect(() => {
    if (!showArticleForm || !requiredFieldsComplete) {
      setAutoSaved(false);
      return;
    }

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          "quality-learners-article-draft",
          JSON.stringify({ ...formData, files: [] })
        );
        setAutoSaved(true);
      } catch {
        setAutoSaved(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [formData, showArticleForm, requiredFieldsComplete]);

  useEffect(() => {
    if (showArticleForm && editorRef.current) {
      editorRef.current.innerHTML = formData.body || "";
    }
  }, [showArticleForm]);

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = articles.filter((article) => {
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query) ||
        article.ref.toLowerCase().includes(query);

      const matchesIssue =
        !issueFilter || article.bulletin === issueFilter;

      const matchesStatus =
        !statusFilter || article.status === statusFilter;

      const matchesCategory =
        !categoryFilter || article.category === categoryFilter;

      return (
        matchesSearch &&
        matchesIssue &&
        matchesStatus &&
        matchesCategory
      );
    });

    if (sortOrder === "oldest") {
      result = [...result].reverse();
    }

    return result;
  }, [
    articles,
    search,
    issueFilter,
    statusFilter,
    categoryFilter,
    sortOrder,
  ]);

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
    setAutoSaved(false);
    setMessage("");
  };

  const openArticleForm = () => {
    setFormData({
      ...emptyForm,
      ref: getNextArticleRef(articles),
    });
    setDeclarations(declarationLabels.map(() => false));
    setFiles([]);
    setMessage("");
    setShowPreview(false);
    setShowArticleForm(true);
  };

  const closeArticleForm = () => {
    setShowArticleForm(false);
    setShowPreview(false);
    setMessage("");
  };

  const runEditorCommand = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);

    if (editorRef.current) {
      updateField("body", editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = window.prompt("Enter link URL");
    if (url) runEditorCommand("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Enter image URL");
    if (url) runEditorCommand("insertImage", url);
  };

  const insertTable = () => {
    runEditorCommand(
      "insertHTML",
      '<table border="1" style="width:100%;border-collapse:collapse"><tbody><tr><td style="padding:8px">Heading 1</td><td style="padding:8px">Heading 2</td></tr><tr><td style="padding:8px">Content</td><td style="padding:8px">Content</td></tr></tbody></table><p><br/></p>'
    );
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    const maxFileSize = 3 * 1024 * 1024;
    const maxTotalSize = 12 * 1024 * 1024;

    const newFiles = [...files];

    for (const file of selectedFiles) {
      if (file.size > maxFileSize) {
        setMessage(`${file.name} exceeds the 3 MB per-file limit.`);
        continue;
      }

      if (newFiles.length >= 4) {
        setMessage("You can upload a maximum of 4 supporting files.");
        break;
      }

      const totalSize =
        newFiles.reduce((total, item) => total + item.size, 0) +
        file.size;

      if (totalSize > maxTotalSize) {
        setMessage("Total supporting files cannot exceed 12 MB.");
        break;
      }

      newFiles.push(file);
      setMessage("");
    }

    setFiles(newFiles);
    event.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((previous) => previous.filter((_, i) => i !== index));
  };

  const saveArticle = (status) => {
    if (!requiredFieldsComplete) {
      setMessage("Please complete Linked bulletin, Article category, Article title and Author name.");
      return;
    }

    if (status === "Submitted" && !declarations.every(Boolean)) {
      setMessage("Please confirm all submission declarations before submitting.");
      return;
    }

    const newArticle = {
      id: Date.now(),
      ref: formData.ref,
      title: formData.title.trim(),
      author: formData.author.trim(),
      bulletin: formData.bulletin,
      status,
      revision: 0,
      category: formData.category,
      details: {
        ...formData,
        body: formData.body,
      },
      fileNames: files.map((file) => file.name),
    };

    setArticles((previous) => [newArticle, ...previous]);

    try {
      localStorage.removeItem("quality-learners-article-draft");
    } catch {
      // Local storage may be unavailable in some browser environments.
    }

    setShowArticleForm(false);
    setShowPreview(false);
    setMessage("");
  };

  const fieldLabel = (label, required = false) => (
    <label className="mb-2 block text-sm font-semibold text-slate-700">
      {label}
      {required && <span className="ml-1 text-rose-500">*</span>}
    </label>
  );

  const toolbarButton = (label, onClick, title) => (
    <button
      key={label}
      type="button"
      title={title || label}
      onClick={onClick}
      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-[#087f83]"
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-7 pb-10">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Article Submissions
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Write articles and submit them for review.
          </p>
        </div>

        {showNewArticleButton && (
          <button
            type="button"
            onClick={openArticleForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087f83] to-[#0b9994] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-teal-100"
          >
            <span className="text-lg leading-none">+</span>
            New Article
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col items-stretch gap-3 xl:flex-row xl:items-center">
        <div className="relative min-w-0 flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
            ⌕
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author or reference..."
            className={`${inputClass} pl-11`}
          />
        </div>

        <select
          value={issueFilter}
          onChange={(e) => setIssueFilter(e.target.value)}
          className={`${inputClass} xl:w-[230px]`}
        >
          <option value="">All issues</option>
          <option value="BLQ-006">BLQ-006 · Quality Improvement & Regulatory Updates</option>
          <option value="ok">ok · Quality Management</option>
          <option value="BLQ-004">BLQ-004 · From Capability to Culture</option>
          <option value="BLQ-005">BLQ-005 · Quality in everyday practice</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputClass} xl:w-[205px]`}
        >
          <option value="">All statuses</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`${inputClass} xl:w-[205px]`}
        >
          <option value="">All categories</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className={`${inputClass} xl:w-[145px]`}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* Articles Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Article</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Author</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Bulletin</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Revision</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredArticles.map((article) => (
                <tr key={article.id} className="transition-colors hover:bg-teal-50/30">
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold leading-6 text-[#10283f]">{article.title}</span>
                      <span className="text-xs font-medium text-slate-400">{article.ref}</span>
                      {article.sample && (
                        <span className="w-fit rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold tracking-wide text-amber-700">
                          SAMPLE DATA
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm text-slate-600">{article.author}</td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-slate-600">{article.bulletin}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(article.status)}`}>
                      {article.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm font-semibold text-slate-600">{article.revision}</td>
                </tr>
              ))}

              {filteredArticles.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-14 text-center text-sm text-slate-400">
                    No articles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4">
          <p className="text-xs text-slate-500">
            Showing {filteredArticles.length} of {articles.length} articles
          </p>
        </div>
      </div>

      {/* New Article Form Modal */}
      {showArticleForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10283f]/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="relative flex shrink-0 items-center justify-between overflow-hidden bg-gradient-to-r from-[#10283f] to-[#087f83] px-7 py-6">
              <div className="pointer-events-none absolute -right-8 -top-16 h-44 w-44 rounded-full border-[22px] border-white/10" />
              <div className="pointer-events-none absolute right-36 -bottom-16 h-32 w-32 rounded-full bg-white/5" />

              <div className="relative">
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Write an article
                </h2>
                <p className="mt-1 text-sm text-teal-50/80">
                  Drafts autosave after the required fields are complete.
                </p>
              </div>

              <button
                type="button"
                onClick={closeArticleForm}
                aria-label="Close"
                className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 text-2xl text-white transition-all duration-300 hover:rotate-90 hover:bg-white/10"
              >
                ×
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
              <div className="space-y-7">
                {/* Article Reference */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    {fieldLabel("Article reference")}
                    <input
                      value={formData.ref}
                      readOnly
                      className={`${inputClass} bg-slate-50 font-semibold text-slate-500`}
                    />
                  </div>

                  <div>
                    {fieldLabel("Linked bulletin", true)}
                    <select
                      value={formData.bulletin}
                      onChange={(e) => updateField("bulletin", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select a bulletin</option>
                      <option value="BLQ-006">BLQ-006 · Quality Improvement & Regulatory Updates</option>
                      <option value="ok">ok · Quality Management</option>
                      <option value="BLQ-005">BLQ-005 · Quality in everyday practice</option>
                      <option value="BLQ-004">BLQ-004 · From Capability to Culture</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    {fieldLabel("Article category", true)}
                    <select
                      value={formData.category}
                      onChange={(e) => updateField("category", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select article category</option>
                      {categoryOptions.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Article Details */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="mb-5 text-base font-bold text-[#10283f]">Article details</h3>

                  <div className="space-y-5">
                    <div>
                      {fieldLabel("Article title", true)}
                      <input
                        value={formData.title}
                        onChange={(e) => updateField("title", e.target.value)}
                        placeholder="Enter article title"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      {fieldLabel("Subtitle")}
                      <input
                        value={formData.subtitle}
                        onChange={(e) => updateField("subtitle", e.target.value)}
                        placeholder="Enter subtitle"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        {fieldLabel("Author name", true)}
                        <input
                          value={formData.author}
                          onChange={(e) => updateField("author", e.target.value)}
                          placeholder="Enter author name"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        {fieldLabel("Co-author")}
                        <input
                          value={formData.coAuthor}
                          onChange={(e) => updateField("coAuthor", e.target.value)}
                          placeholder="Enter co-author name"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        {fieldLabel("Designation")}
                        <input
                          value={formData.designation}
                          onChange={(e) => updateField("designation", e.target.value)}
                          placeholder="Enter designation"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        {fieldLabel("Organization")}
                        <input
                          value={formData.organization}
                          onChange={(e) => updateField("organization", e.target.value)}
                          placeholder="Enter organization"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        {fieldLabel("Email address")}
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          placeholder="Enter email address"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        {fieldLabel("LinkedIn profile")}
                        <input
                          value={formData.linkedin}
                          onChange={(e) => updateField("linkedin", e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      {fieldLabel("Keywords")}
                      <input
                        value={formData.keywords}
                        onChange={(e) => updateField("keywords", e.target.value)}
                        placeholder="Enter keywords separated by commas"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      {fieldLabel("Abstract")}
                      <textarea
                        rows={5}
                        value={formData.abstract}
                        onChange={(e) => updateField("abstract", e.target.value)}
                        placeholder="Write article abstract..."
                        className={`${inputClass} resize-y`}
                      />
                    </div>
                  </div>
                </div>

                {/* Article Body */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="mb-4 text-base font-bold text-[#10283f]">Article body</h3>

                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-3">
                      {toolbarButton("B", () => runEditorCommand("bold"), "Bold")}
                      {toolbarButton("I", () => runEditorCommand("italic"), "Italic")}
                      {toolbarButton("U", () => runEditorCommand("underline"), "Underline")}
                      {toolbarButton("Heading", () => runEditorCommand("formatBlock", "H2"))}
                      {toolbarButton("Bullets", () => runEditorCommand("insertUnorderedList"))}
                      {toolbarButton("Numbered", () => runEditorCommand("insertOrderedList"))}
                      {toolbarButton("Quote", () => runEditorCommand("formatBlock", "BLOCKQUOTE"))}
                      {toolbarButton("Link", insertLink)}
                      {toolbarButton("Table", insertTable)}
                      {toolbarButton("Image", insertImage)}
                      {toolbarButton("Undo", () => runEditorCommand("undo"))}
                      {toolbarButton("Redo", () => runEditorCommand("redo"))}
                      {toolbarButton("Plain text", () => runEditorCommand("removeFormat"))}
                    </div>

                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={(e) => updateField("body", e.currentTarget.innerHTML)}
                      className="min-h-[260px] px-4 py-4 text-sm leading-7 text-slate-700 outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-teal-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                      data-placeholder="Start writing your article..."
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-3 text-xs text-slate-400">
                    <span>{wordCount} words · {characterCount} characters · {readingTime} min read</span>
                    <span>Rich text editor</span>
                  </div>
                </div>

                {/* References and Notes */}
                <div className="border-t border-slate-100 pt-6">
                  <div className="space-y-5">
                    <div>
                      {fieldLabel("References")}
                      <textarea
                        rows={4}
                        value={formData.references}
                        onChange={(e) => updateField("references", e.target.value)}
                        placeholder="Add article references..."
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div>
                      {fieldLabel("Supporting notes")}
                      <textarea
                        rows={3}
                        value={formData.supportingNotes}
                        onChange={(e) => updateField("supportingNotes", e.target.value)}
                        placeholder="Enter supporting notes..."
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div>
                      {fieldLabel("Conflict of interest details")}
                      <textarea
                        rows={3}
                        value={formData.conflictDetails}
                        onChange={(e) => updateField("conflictDetails", e.target.value)}
                        placeholder="Enter 'None declared' when applicable."
                        className={`${inputClass} resize-y`}
                      />
                      <p className="mt-2 text-xs text-slate-400">
                        Enter ‘None declared’ when applicable.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Supporting Files */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="mb-2 text-base font-bold text-[#10283f]">Supporting files</h3>
                  <p className="mb-4 text-xs text-slate-500">
                    Up to 3 MB per file and 12 MB per record.
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-7 text-center transition hover:border-teal-400 hover:bg-teal-50/40"
                  >
                    <span className="mb-2 text-2xl text-[#087f83]">↑</span>
                    <span className="text-sm font-semibold text-slate-700">Click to upload supporting files</span>
                    <span className="mt-1 text-xs text-slate-400">Select files from your device</span>
                  </button>

                  {files.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {files.map((file, index) => (
                        <div key={`${file.name}-${index}`} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-700">{file.name}</p>
                            <p className="text-xs text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="ml-3 text-xs font-semibold text-rose-500 hover:text-rose-700"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submission Declarations */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="mb-4 text-base font-bold text-[#10283f]">Submission declarations</h3>

                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    {declarationLabels.map((label, index) => (
                      <label key={label} className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={declarations[index]}
                          onChange={(e) => {
                            setDeclarations((previous) =>
                              previous.map((value, i) => i === index ? e.target.checked : value)
                            );
                          }}
                          className="h-4 w-4 rounded border-slate-300 accent-[#087f83]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Messages */}
                {message && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {message}
                  </div>
                )}

                {/* Footer Actions */}
                <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    {autoSaved ? "Draft autosaved locally" : "Draft autosave will start after required fields are complete."}
                  </p>

                  <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={closeArticleForm}
                      className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPreview(true)}
                      className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Preview
                    </button>

                    <button
                      type="button"
                      onClick={() => saveArticle("Draft")}
                      className="rounded-xl border border-[#087f83] bg-white px-6 py-3 text-sm font-semibold text-[#087f83] transition hover:bg-teal-50"
                    >
                      Save draft
                    </button>

                    <button
                      type="button"
                      onClick={() => saveArticle("Submitted")}
                      className="rounded-xl bg-gradient-to-r from-[#087f83] to-[#0b9994] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Submit for review
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Article Preview */}
      {showPreview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6">
          <div className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h2 className="text-xl font-bold text-[#10283f]">Article preview</h2>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="space-y-5 px-6 py-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#087f83]">
                  {formData.category || "Article category"}
                </p>
                <h1 className="mt-2 text-2xl font-bold text-[#10283f]">
                  {formData.title || "Article title"}
                </h1>
                {formData.subtitle && (
                  <p className="mt-2 text-base text-slate-500">{formData.subtitle}</p>
                )}
                <p className="mt-4 text-sm text-slate-500">
                  {formData.author || "Author name"}
                  {formData.designation && ` · ${formData.designation}`}
                  {formData.organization && ` · ${formData.organization}`}
                </p>
              </div>

              {formData.keywords && (
                <p className="text-sm text-slate-500">
                  <strong>Keywords:</strong> {formData.keywords}
                </p>
              )}

              {formData.abstract && (
                <div>
                  <h3 className="mb-2 font-bold text-[#10283f]">Abstract</h3>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{formData.abstract}</p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-5">
                <h3 className="mb-3 font-bold text-[#10283f]">Article body</h3>
                <div
                  className="article-preview-content text-sm leading-7 text-slate-700 [&_h2]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{
                    __html: formData.body || "<p>Your article content will appear here.</p>",
                  }}
                />
              </div>

              {formData.references && (
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="mb-2 font-bold text-[#10283f]">References</h3>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{formData.references}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ArticleSubmissions;

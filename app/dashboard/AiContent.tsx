"use client";

/**
 * Renders AI-generated text with proper blog-like formatting.
 * Handles: **bold**, headers (##, ###), bullet points (-), numbered lists, and paragraphs.
 */
export default function AiContent({ text }: { text: string }) {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];
    let listBuffer: { type: "ul" | "ol"; items: React.ReactNode[] } | null = null;
    let key = 0;

    const flushList = () => {
        if (!listBuffer) return;
        if (listBuffer.type === "ul") {
            elements.push(
                <ul key={key++} style={{ margin: "10px 0", paddingLeft: "6px", listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {listBuffer.items.map((item, i) => (
                        <li key={i} style={{ display: "flex", gap: "10px", fontSize: "13px", color: "#a8a29e", lineHeight: 1.7 }}>
                            <span style={{ color: "#e2a229", fontWeight: 700, flexShrink: 0, marginTop: "2px" }}>•</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            );
        } else {
            elements.push(
                <ol key={key++} style={{ margin: "10px 0", paddingLeft: "6px", listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", counterReset: "item" }}>
                    {listBuffer.items.map((item, i) => (
                        <li key={i} style={{ display: "flex", gap: "10px", fontSize: "13px", color: "#a8a29e", lineHeight: 1.7 }}>
                            <span style={{ color: "#2dd4a8", fontWeight: 700, flexShrink: 0, minWidth: "20px", fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", marginTop: "2px" }}>{i + 1}.</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ol>
            );
        }
        listBuffer = null;
    };

    for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const trimmed = raw.trim();

        // Skip empty lines (flush any pending list)
        if (!trimmed) {
            flushList();
            continue;
        }

        // --- Headers ---
        if (trimmed.startsWith("## ")) {
            flushList();
            elements.push(
                <h2 key={key++} style={{ fontSize: "17px", fontWeight: 700, color: "#e6e1d8", margin: "20px 0 8px", paddingBottom: "8px", borderBottom: "1px solid #2a2a2a", display: "flex", alignItems: "center", gap: "8px" }}>
                    {renderInline(trimmed.slice(3))}
                </h2>
            );
            continue;
        }

        if (trimmed.startsWith("### ")) {
            flushList();
            elements.push(
                <h3 key={key++} style={{ fontSize: "15px", fontWeight: 600, color: "#e6e1d8", margin: "16px 0 6px", display: "flex", alignItems: "center", gap: "6px" }}>
                    {renderInline(trimmed.slice(4))}
                </h3>
            );
            continue;
        }

        // Lines that are bold-only act as section headers: **1. Something**
        const boldHeaderMatch = trimmed.match(/^\*\*(\d+)\.\s*(.+?)\*\*$/);
        if (boldHeaderMatch) {
            flushList();
            elements.push(
                <div key={key++} style={{ display: "flex", alignItems: "center", gap: "10px", margin: "18px 0 8px" }}>
                    <span style={{ width: "26px", height: "26px", borderRadius: "8px", background: "rgba(226,162,41,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "#e2a229", flexShrink: 0, fontFamily: "'JetBrains Mono', monospace" }}>
                        {boldHeaderMatch[1]}
                    </span>
                    <span style={{ fontSize: "15px", fontWeight: 600, color: "#e6e1d8" }}>
                        {renderInline(boldHeaderMatch[2])}
                    </span>
                </div>
            );
            continue;
        }

        // --- Bullet points ---
        const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
        if (bulletMatch) {
            if (!listBuffer || listBuffer.type !== "ul") {
                flushList();
                listBuffer = { type: "ul", items: [] };
            }
            listBuffer.items.push(renderInline(bulletMatch[1]));
            continue;
        }

        // --- Numbered list ---
        const numMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
        if (numMatch) {
            if (!listBuffer || listBuffer.type !== "ol") {
                flushList();
                listBuffer = { type: "ol", items: [] };
            }
            listBuffer.items.push(renderInline(numMatch[2]));
            continue;
        }

        // --- Sub-bullet (indented) ---
        const subBullet = raw.match(/^\s{2,}[-*]\s+(.+)$/);
        if (subBullet && listBuffer) {
            // Append to last item as a sub-point
            const last = listBuffer.items.length - 1;
            if (last >= 0) {
                listBuffer.items[last] = (
                    <>
                        {listBuffer.items[last]}
                        <div style={{ marginTop: "4px", paddingLeft: "12px", fontSize: "12px", color: "#78716c", display: "flex", gap: "6px" }}>
                            <span style={{ color: "#57534e" }}>↳</span>
                            {renderInline(subBullet[1])}
                        </div>
                    </>
                );
            }
            continue;
        }

        // --- Regular paragraph ---
        flushList();
        elements.push(
            <p key={key++} style={{ fontSize: "13px", color: "#a8a29e", lineHeight: 1.8, margin: "8px 0" }}>
                {renderInline(trimmed)}
            </p>
        );
    }

    flushList();

    return <div style={{ maxWidth: "100%" }}>{elements}</div>;
}

/** Renders inline formatting: **bold**, *italic*, `code`, and [links](url) */
function renderInline(text: string): React.ReactNode {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let k = 0;

    while (remaining.length > 0) {
        // Bold: **text**
        const boldIdx = remaining.indexOf("**");
        if (boldIdx !== -1) {
            const endIdx = remaining.indexOf("**", boldIdx + 2);
            if (endIdx !== -1) {
                if (boldIdx > 0) parts.push(remaining.slice(0, boldIdx));
                parts.push(
                    <strong key={k++} style={{ color: "#e6e1d8", fontWeight: 600 }}>
                        {remaining.slice(boldIdx + 2, endIdx)}
                    </strong>
                );
                remaining = remaining.slice(endIdx + 2);
                continue;
            }
        }

        // Inline code: `text`
        const codeIdx = remaining.indexOf("`");
        if (codeIdx !== -1) {
            const endCode = remaining.indexOf("`", codeIdx + 1);
            if (endCode !== -1) {
                if (codeIdx > 0) parts.push(remaining.slice(0, codeIdx));
                parts.push(
                    <code key={k++} style={{ background: "rgba(226,162,41,0.08)", color: "#f0b840", padding: "1px 6px", borderRadius: "4px", fontSize: "12px", fontFamily: "'JetBrains Mono', monospace" }}>
                        {remaining.slice(codeIdx + 1, endCode)}
                    </code>
                );
                remaining = remaining.slice(endCode + 1);
                continue;
            }
        }

        // No more formatting, push the rest
        parts.push(remaining);
        break;
    }

    return parts.length === 1 ? parts[0] : <>{parts}</>;
}

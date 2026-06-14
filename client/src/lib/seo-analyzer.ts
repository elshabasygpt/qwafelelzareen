export interface SeoAnalysisResult {
    score: number;
    issues: string[];
    goodPoints: string[];
}

export function analyzeSeo(content: string, title: string, keyword: string, metaDesc: string): SeoAnalysisResult {
    const issues: string[] = [];
    const goodPoints: string[] = [];
    let score = 100;

    if (!keyword) {
        return { score: 0, issues: ["Please enter a focus keyword to start analysis."], goodPoints: [] };
    }

    const lowerContent = content.toLowerCase();
    const lowerTitle = title.toLowerCase();
    const lowerKeyword = keyword.toLowerCase();

    // 1. Keyword in Title
    if (lowerTitle.includes(lowerKeyword)) {
        goodPoints.push("Focus keyword appears in the SEO title.");
    } else {
        issues.push("Focus keyword does not appear in the SEO title.");
        score -= 20;
    }

    // 2. Keyword density
    const textContent = content.replace(/<[^>]*>/g, ""); // basic strip tags
    const wordCount = textContent.split(/\s+/).length;
    const keywordCount = (lowerContent.match(new RegExp(lowerKeyword, "g")) || []).length;

    if (wordCount < 300) {
        issues.push(`Content is too short (${wordCount} words). Aim for at least 300 words.`);
        score -= 10;
    } else {
        goodPoints.push("Content length is good.");
    }

    if (keywordCount === 0) {
        issues.push("Focus keyword not found in content.");
        score -= 20;
    } else {
        const density = (keywordCount / wordCount) * 100;
        if (density > 2.5) {
            issues.push(`Keyword density is too high (${density.toFixed(1)}%). Risk of keyword stuffing.`);
            score -= 5;
        } else if (density < 0.5) {
            issues.push(`Keyword density is low (${density.toFixed(1)}%). Consider using it more frequently.`);
            score -= 5;
        } else {
            goodPoints.push(`Keyword density is good (${density.toFixed(1)}%).`);
        }
    }

    // 3. Meta Description
    if (!metaDesc) {
        issues.push("Meta description is missing.");
        score -= 10;
    } else {
        if (metaDesc.length < 120) {
            issues.push("Meta description is too short (under 120 chars).");
            score -= 5;
        } else if (metaDesc.length > 160) {
            issues.push("Meta description is too long (over 160 chars).");
            score -= 5;
        } else {
            goodPoints.push("Meta description length is optimal.");
        }

        if (metaDesc.toLowerCase().includes(lowerKeyword)) {
            goodPoints.push("Keyword found in meta description.");
        } else {
            issues.push("Meta description does not contain the focus keyword.");
            score -= 5;
        }
    }

    // 4. Content Structure
    if (content.match(/<h[2-3]/)) {
        goodPoints.push("Content uses subheadings (H2/H3).");
    } else {
        issues.push("No subheadings found (H2/H3). Use them to structure content.");
        score -= 5;
    }

    if (content.match(/<img/)) {
        const imagesWithAlt = (content.match(/<img[^>]+alt=["'][^"']+["']/) || []).length;
        const totalImages = (content.match(/<img/) || []).length;

        if (totalImages > 0 && imagesWithAlt === totalImages) {
            goodPoints.push("Images have ALT tags.");
        } else if (totalImages > 0) {
            issues.push("Some images specific ALT tags.");
            score -= 5;
        }
    }

    return {
        score: Math.max(0, score),
        issues,
        goodPoints
    };
}

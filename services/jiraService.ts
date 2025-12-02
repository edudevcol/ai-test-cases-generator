import { TestCase, JiraConfig } from '../types';

// Helper to create Atlassian Document Format (ADF) paragraph
const createParagraph = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text }]
});

// Helper to create ADF heading
const createHeading = (text: string, level: number = 3) => ({
  type: "heading",
  attrs: { level },
  content: [{ type: "text", text }]
});

export const exportToJira = async (
  testCases: TestCase[],
  config: JiraConfig,
  onProgress: (current: number, total: number) => void
): Promise<{ success: number; failed: number; errors: string[] }> => {
  const { domain, email, apiToken, projectKey, issueType } = config;

  // Clean domain just in case user includes https://
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const url = `https://${cleanDomain}/rest/api/3/issue`;

  // Basic Auth
  const auth = btoa(`${email}:${apiToken}`);

  let success = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    onProgress(i + 1, testCases.length);

    // Build description using Atlassian Document Format (ADF)
    const descriptionContent = [
      createHeading("Descripción"),
      createParagraph(tc.description || "Sin descripción detallada."),
      createHeading("Precondiciones"),
      createParagraph(tc.preconditions || "Ninguna."),
      createHeading("Pasos"),
      {
        type: "orderedList",
        content: tc.steps.map(step => ({
          type: "listItem",
          content: [createParagraph(step)]
        }))
      },
      createHeading("Resultado Esperado"),
      createParagraph(tc.expectedResult || "N/A"),
      createParagraph(`Prioridad Sugerida: ${tc.priority}`)
    ];

    const body = {
      fields: {
        project: { key: projectKey },
        summary: `[QA] ${tc.summary}`,
        issuetype: { name: issueType },
        description: {
          version: 1,
          type: "doc",
          content: descriptionContent
        },
        // You might map priority here if you know the IDs, but it's risky without fetching metadata first
      }
    };

    try {
      // Use the proxy endpoint
      const response = await fetch('/api/proxy/jira', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url,
          method: 'POST',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: body
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Jira API Error:", errorData);
        throw new Error(JSON.stringify(errorData.errors || errorData.errorMessages || response.statusText));
      }

      success++;
    } catch (error: any) {
      console.error(`Error exporting test case ${tc.id}:`, error);
      failed++;
      // Handle typical CORS error message for clarity
      if (error.message === "Failed to fetch") {
        errors.push("Error de conexión (Posible bloqueo CORS del navegador).");
      } else {
        errors.push(error.message);
      }
    }
  }

  return { success, failed, errors: [...new Set(errors)] }; // Return unique errors
};
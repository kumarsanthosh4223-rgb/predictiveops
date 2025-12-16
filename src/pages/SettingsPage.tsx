import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Save, Globe, Mail, Lock, Sparkles, Settings } from "lucide-react";
import { api } from "../lib/api";
import { toast } from "sonner";

export function SettingsPage() {
    const [jiraDomain, setJiraDomain] = useState("https://vquiver.atlassian.net");
    const [jiraEmail, setJiraEmail] = useState("tarakesh@vquiver.com");
    // Default token from user request
    const [jiraToken, setJiraToken] = useState("ATATT3xFfGF0cBypyq2pS6oNMIOE42J7hA6cCOJJzrosge8G3S3clBAu3yZV2yk45-2NaiA_Af3aKCAA5lG2Tt-ByaQ9T9ixPzyShr_XlL7Yg4Bmhmt5uTOC7gmRNZlD9y7l2mFeFMGj8BJ2wOctuFbstpd29SFs-v5xYRiVQFhwq4-epDqJxF4=383F6A11");
    const [jiraProject, setJiraProject] = useState("SUP"); // User confirmed SUP-1
    const [jiraIssueType, setJiraIssueType] = useState("Task");
    const [llmApiKey, setLlmApiKey] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        const config = await api.getJiraConfig();
        if (config) {
            setJiraDomain(config.domain);
            setJiraEmail(config.email);
            setJiraToken(config.token);
            if (config.project) setJiraProject(config.project);
            if (config.issueType) setJiraIssueType(config.issueType);
            if (config.llmApiKey) setLlmApiKey(config.llmApiKey);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.saveJiraConfig({
                domain: jiraDomain,
                email: jiraEmail,
                token: jiraToken,
                project: jiraProject,
                issueType: jiraIssueType,
                llmApiKey: llmApiKey
            });
            toast.success("Settings saved successfully");
        } catch (error) {
            toast.error("Failed to save settings");
        } finally {
            setIsLoading(false);
        }
    };

    const handleTest = async (e: React.MouseEvent) => {
        e.preventDefault();
        const toastId = toast.loading("Testing connection...");
        try {
            // Ensure config is saved first or warn? 
            // We'll trust the loaded config for now, assuming user saved.
            const result = await api.testJiraConnection();
            if (result.success) {
                toast.success(result.message, { id: toastId });
            } else {
                toast.error(result.message, { id: toastId, duration: 5000 });
            }
        } catch (e) {
            toast.error("Test failed unexpected", { id: toastId });
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div>
                <h2 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">Settings</h2>
                <p className="text-slate-500">Manage your integrations and preferences.</p>
            </div>

            <Card className="glass-card max-w-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Settings className="h-5 w-5 text-sap-blue" />
                        Jira Service Management Integration
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg text-sm text-blue-700 dark:text-blue-300">
                            Configure your Jira Cloud connection to enable real ticket creation from the User Portal.
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <Globe className="h-4 w-4 text-slate-400" /> Jira Domain URL
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://vquiver.atlassian.net"
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-sap-blue"
                                    value={jiraDomain}
                                    onChange={(e) => setJiraDomain(e.target.value)}
                                    required
                                />
                                <p className="text-xs text-slate-400">The full URL of your Atlassian Jira Cloud instance.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <Settings className="h-4 w-4 text-slate-400" /> Project Key
                                </label>
                                <input
                                    type="text"
                                    placeholder="KAN, IT, SUP"
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-sap-blue uppercase font-mono"
                                    value={jiraProject}
                                    onChange={(e) => setJiraProject(e.target.value)}
                                    maxLength={10}
                                    required
                                />
                                <p className="text-xs text-slate-400">The short key of the Jira project where tickets should be created (e.g. <code>KAN</code> for Kanban project).</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <Settings className="h-4 w-4 text-slate-400" /> Issue Type
                                </label>
                                <input
                                    type="text"
                                    placeholder="Task, Bug, Service Request"
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-sap-blue"
                                    value={jiraIssueType}
                                    onChange={(e) => setJiraIssueType(e.target.value)}
                                    required
                                />
                                <p className="text-xs text-slate-400">The exact name of the Issue Type to create (e.g. <code>Task</code>, <code>Bug</code>, <code>Service Request</code>).</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-slate-400" /> Account Email
                                </label>
                                <input
                                    type="email"
                                    placeholder="tarakesh@vquiver.com"
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-sap-blue"
                                    value={jiraEmail}
                                    onChange={(e) => setJiraEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                    <Lock className="h-4 w-4 text-slate-400" /> API Token
                                </label>
                                <input
                                    type="password"
                                    placeholder="ATATT3xFfGF0cBypyq2pS6oNMIOE42J7hA6cCOJJzrosge8G3S3clBAu3yZV2yk45-2NaiA_Af3aKCAA5lG2Tt-ByaQ9T9ixPzyShr_XlL7Yg4Bmhmt5uTOC7gmRNZlD9y7l2mFeFMGj8BJ2wOctuFbstpd29SFs-v5xYRiVQFhwq4-epDqJxF4=383F6A11"
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-sap-blue font-mono"
                                    value={jiraToken}
                                    onChange={(e) => setJiraToken(e.target.value)}
                                    required
                                />
                                <p className="text-xs text-slate-400">
                                    Create a token at <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noreferrer" className="text-sap-blue hover:underline">id.atlassian.com</a>
                                </p>
                            </div>
                        </div>

                        <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                            <Button type="button" variant="outline" onClick={handleTest} className="gap-2">
                                Test Connection
                            </Button>
                            <Button type="submit" className="min-w-[140px] gap-2" disabled={isLoading}>
                                <Save className="h-4 w-4" />
                                {isLoading ? "Saving..." : "Save Configuration"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card className="glass-card max-w-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Sparkles className="h-5 w-5 text-purple-600" />
                        AI Model Configuration
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="p-4 bg-purple-50/50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800 rounded-lg text-sm text-purple-700 dark:text-purple-300">
                            Configure the LLM (Large Language Model) to generate intelligent solutions for user tickets.
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <Lock className="h-4 w-4 text-slate-400" /> GEMINI API Key
                            </label>
                            <input
                                type="password"
                                placeholder="AIzaSy..."
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                                value={llmApiKey}
                                onChange={(e) => setLlmApiKey(e.target.value)}
                            />
                            <p className="text-xs text-slate-400">
                                Leave empty to use the built-in Mock AI. Get a key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-purple-600 hover:underline">Google AI Studio</a>.
                            </p>
                        </div>
                        <div className="pt-4 flex items-center justify-end border-t border-slate-200 dark:border-slate-800">
                            <Button type="button" onClick={handleSave} className="min-w-[100px]" disabled={isLoading}>
                                Update AI Settings
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
    BookOpen, Code, Quote as QuoteIcon,
    Mic, AlertCircle, CheckCircle2,
    Info, AlertTriangle, HelpCircle, ExternalLink,
    CheckSquare, Type, Hash, Terminal, Layers, Lightbulb
} from 'lucide-react';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import type { LessonComponent } from '../types/lessonComponents';

interface LessonContentRendererProps {
    components: LessonComponent[];
}

// --- Helper Components ---

const MarkdownText = ({ text, className = "" }: { text: string; className?: string }) => (
    <div className={`prose prose-zinc dark:prose-invert max-w-none break-words ${className}`}>
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                pre: ({ node, ...props }) => (
                    <div className="overflow-x-auto w-full max-w-full rounded-lg border bg-zinc-950 text-zinc-50 my-4" dir="ltr">
                        <pre {...props} className="p-4 min-w-max" />
                    </div>
                ),
                code: ({ node, ...props }) => {
                    const isInline = !props.className?.includes('language-');
                    return (
                        <code {...props} className={`${isInline ? 'bg-muted px-1.5 py-0.5 rounded font-mono text-sm text-foreground' : 'font-mono text-sm'}`} dir="ltr" />
                    );
                },
                p: ({ node, ...props }) => <p {...props} className="mb-4 last:mb-0 leading-7" />,
                a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium" />
            }}
        >
            {text}
        </ReactMarkdown>
    </div>
);

const HeadingComponent = ({ level, text }: { level: 1 | 2 | 3 | 4; text: string }) => {
    const baseClass = "font-bold text-foreground mt-8 mb-4 scroll-m-20 tracking-tight";
    switch (level) {
        case 1: return <h1 className={`text-4xl ${baseClass}`}>{text}</h1>;
        case 2: return <h2 className={`text-3xl ${baseClass} border-b pb-2 first:mt-0`}>{text}</h2>;
        case 3: return <h3 className={`text-2xl ${baseClass}`}>{text}</h3>;
        case 4: return <h4 className={`text-xl ${baseClass}`}>{text}</h4>;
        default: return <h6 className={`text-base ${baseClass}`}>{text}</h6>;
    }
};

// --- Main Renderer ---

export function LessonContentRenderer({ components }: LessonContentRendererProps) {
    if (!components || components.length === 0) {
        return (
            <div className="p-12 text-center border-2 border-dashed rounded-xl bg-muted/30">
                <p className="text-muted-foreground">Waiting for content generation...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 text-foreground pb-20 w-full max-w-full break-words">
            {components.map((component, index) => {
                const key = `${component.type}-${index}`;

                switch (component.type) {
                    case 'text':
                        return <MarkdownText key={key} text={component.text} />;

                    case 'heading':
                        return <HeadingComponent key={key} level={component.level} text={component.text} />;

                    case 'quote':
                        return (
                            <blockquote key={key} className="mt-6 border-s-4 border-primary ps-6 italic text-muted-foreground">
                                <div className="flex gap-2">
                                    <QuoteIcon className="h-6 w-6 text-primary/40 flex-shrink-0" />
                                    <div>
                                        <MarkdownText text={component.text} className="mb-2" />
                                        {component.author && <cite className="block text-sm font-medium not-italic text-foreground">— {component.author}</cite>}
                                    </div>
                                </div>
                            </blockquote>
                        );

                    case 'code':
                        return (
                            <div key={key} className="my-6 rounded-lg overflow-hidden border bg-zinc-950 text-zinc-50 w-full max-w-full shadow-sm" dir="ltr">
                                <div className="px-4 py-2 bg-zinc-900 text-xs text-zinc-400 uppercase select-none flex items-center gap-2 border-b border-zinc-800">
                                    <Terminal className="h-3 w-3" />
                                    {component.language}
                                </div>
                                <div className="p-4 overflow-x-auto">
                                    <pre className="font-mono text-sm" dir="ltr">
                                        <code>{component.code}</code>
                                    </pre>
                                </div>
                            </div>
                        );

                    case 'image':
                        return (
                            <figure key={key} className="my-8">
                                <img
                                    src={component.url}
                                    alt={component.caption || "Lesson image"}
                                    className="rounded-lg border bg-muted w-full object-cover max-h-[500px]"
                                    loading="lazy"
                                />
                                {component.caption && (
                                    <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                                        {component.caption}
                                    </figcaption>
                                )}
                            </figure>
                        );

                    case 'video':
                        return (
                            <div key={key} className="my-8 aspect-video rounded-lg overflow-hidden border bg-muted">
                                <iframe
                                    src={component.url.replace('watch?v=', 'embed/')}
                                    className="w-full h-full"
                                    allowFullScreen
                                    title="Video content"
                                />
                            </div>
                        );

                    case 'audio':
                        return (
                            <div key={key} className="my-6 p-4 rounded-lg border bg-muted/50 flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <Mic className="h-5 w-5 text-primary" />
                                </div>
                                <audio controls src={component.url} className="w-full" />
                            </div>
                        );

                    case 'list':
                        const ListTag = component.ordered ? 'ol' : 'ul';
                        return (
                            <ListTag key={key} className={`my-4 space-y-2 w-full max-w-full`}>
                                {component.items.map((item: string, i: number) => (
                                    <li key={i} className="flex items-start gap-3 text-base text-foreground break-words">
                                        <span className="flex-shrink-0 mt-1.5 select-none text-muted-foreground font-medium text-sm w-5 text-right">
                                            {component.ordered ? `${i + 1}.` : '•'}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <MarkdownText text={item} className="[&>p]:mb-0" />
                                        </div>
                                    </li>
                                ))}
                            </ListTag>
                        );

                    case 'table':
                        return (
                            <div key={key} className="my-6 rounded-lg border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            {component.headers.map((header, i) => (
                                                <TableHead key={i} className="font-bold">{header}</TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {component.rows.map((row, i) => (
                                            <TableRow key={i}>
                                                {row.map((cell, j) => (
                                                    <TableCell key={j}>
                                                        <MarkdownText text={cell} className="[&>p]:mb-0" />
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        );

                    case 'alert':
                        const alertStyles = {
                            info: "border-blue-500 bg-blue-50 dark:bg-blue-950/20 text-blue-900 dark:text-blue-200",
                            warning: "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-900 dark:text-yellow-200",
                            error: "border-red-500 bg-red-50 dark:bg-red-950/20 text-red-900 dark:text-red-200",
                            success: "border-green-500 bg-green-50 dark:bg-green-950/20 text-green-900 dark:text-green-200",
                        };
                        const AlertIcon = {
                            info: Info,
                            warning: AlertTriangle,
                            error: AlertCircle,
                            success: CheckCircle2
                        }[component.variant] || Info;

                        return (
                            <div key={key} className={`p-4 my-6 border-s-4 rounded-e-lg flex gap-3 ${alertStyles[component.variant] || alertStyles.info} w-full max-w-full`}>
                                <AlertIcon className="h-5 w-5 flex-shrink-0 mt-0.5" />
                                <div className="text-sm font-medium break-words flex-1">
                                    <MarkdownText text={component.text} className="[&>p]:mb-0" />
                                </div>
                            </div>
                        );

                    case 'divider':
                        return <hr key={key} className="my-8 border-t border-border" />;

                    case 'question_mcq':
                        return (
                            <div key={key} className="my-8 p-6 rounded-xl border bg-card shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                                    <HelpCircle className="h-5 w-5" />
                                    <span>Multiple Choice Question</span>
                                </div>
                                <h4 className="text-lg font-medium mb-4">{component.prompt}</h4>
                                <RadioGroup className="space-y-3">
                                    {component.options.map((option, i) => (
                                        <div key={i} className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                                            <RadioGroupItem value={i.toString()} id={`mcq-${index}-${i}`} />
                                            <Label htmlFor={`mcq-${index}-${i}`} className="flex-1 cursor-pointer">{option}</Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>
                        );

                    case 'question_truefalse':
                        return (
                            <div key={key} className="my-8 p-6 rounded-xl border bg-card shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                                    <CheckSquare className="h-5 w-5" />
                                    <span>True or False</span>
                                </div>
                                <h4 className="text-lg font-medium mb-4">{component.prompt}</h4>
                                <RadioGroup className="space-y-3">
                                    <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent transition-colors">
                                        <RadioGroupItem value="true" id={`tf-${index}-true`} />
                                        <Label htmlFor={`tf-${index}-true`} className="flex-1 cursor-pointer">True</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent transition-colors">
                                        <RadioGroupItem value="false" id={`tf-${index}-false`} />
                                        <Label htmlFor={`tf-${index}-false`} className="flex-1 cursor-pointer">False</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        );

                    case 'question_open':
                        return (
                            <div key={key} className="my-8 p-6 rounded-xl border bg-card shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                                    <HelpCircle className="h-5 w-5" />
                                    <span>Open Question</span>
                                </div>
                                <h4 className="text-lg font-medium mb-4">{component.prompt}</h4>
                                <Input placeholder="Type your answer here..." className="mt-2" dir="auto" />
                            </div>
                        );

                    case 'input_text':
                        return (
                            <div key={key} className="my-4">
                                <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                                    <Type className="h-4 w-4" />
                                    <span>Text Input</span>
                                </div>
                                <Input placeholder={component.placeholder || "Enter text..."} dir="auto" />
                            </div>
                        );

                    case 'input_number':
                        return (
                            <div key={key} className="my-4">
                                <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                                    <Hash className="h-4 w-4" />
                                    <span>Number Input</span>
                                </div>
                                <Input type="number" min={component.min} max={component.max} placeholder="Enter number..." dir="auto" />
                            </div>
                        );

                    case 'input_code':
                        return (
                            <div key={key} className="my-4">
                                <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                                    <Code className="h-4 w-4" />
                                    <span>Code Input ({component.language})</span>
                                </div>
                                <textarea
                                    className="w-full min-h-[100px] p-4 rounded-lg border bg-zinc-950 text-zinc-50 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder={`// Write your ${component.language} code here...`}
                                    dir="ltr"
                                />
                            </div>
                        );

                    case 'exercise':
                        return (
                            <div key={key} className="my-8 p-6 rounded-xl border-2 border-primary/20 bg-primary/5 shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-primary font-bold text-lg">
                                    <BookOpen className="h-6 w-6" />
                                    <span>Exercise</span>
                                </div>
                                <MarkdownText text={component.prompt} className="[&>p]:mb-0" />
                            </div>
                        );

                    case 'example':
                        return (
                            <div key={key} className="my-8 p-6 rounded-xl border bg-muted/50 shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-muted-foreground font-semibold">
                                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                                    <span>Example</span>
                                </div>
                                <MarkdownText text={component.text} className="[&>p]:mb-0" />
                            </div>
                        );

                    case 'stepper':
                        return (
                            <div key={key} className="my-8">
                                <div className="flex items-center gap-2 mb-6 text-primary font-semibold">
                                    <Layers className="h-5 w-5" />
                                    <span>Steps</span>
                                </div>
                                <div className="ms-3 border-s-2 border-muted ps-8 space-y-8">
                                    {component.steps.map((step, i) => (
                                        <div key={i} className="relative">
                                            <div className="absolute -start-[41px] top-0 h-6 w-6 rounded-full bg-background border-2 border-primary flex items-center justify-center text-xs font-bold text-primary">
                                                {i + 1}
                                            </div>
                                            <h5 className="font-bold text-lg mb-2 leading-none pt-0.5">{step.title}</h5>
                                            <MarkdownText text={step.text} className="text-muted-foreground [&>p]:mb-0" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );

                    case 'link':
                        return (
                            <a
                                key={key}
                                href={component.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-primary font-medium transition-colors my-2"
                            >
                                <ExternalLink className="h-4 w-4" />
                                {component.text}
                            </a>
                        );

                    case 'embed':
                        return (
                            <div key={key} className="my-8 aspect-video rounded-lg overflow-hidden border bg-muted">
                                <iframe
                                    src={component.url}
                                    className="w-full h-full"
                                    allowFullScreen
                                    title={`Embedded content from ${component.provider}`}
                                />
                            </div>
                        );

                    default:
                        return null;
                }
            })}
        </div>
    );
}
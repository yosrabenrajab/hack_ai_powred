import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { LessonComponent } from '../types/lessonComponents';

interface LessonContentRendererProps {
    components: LessonComponent[];
}

const HeadingComponent = ({ level, text }: { level: 1 | 2 | 3 | 4; text: string }) => {
    const baseClass = "font-bold text-foreground mt-6 mb-4"; // text-foreground هو المفتاح
    switch (level) {
        case 1: return <h1 className={`text-3xl ${baseClass}`}>{text}</h1>;
        case 2: return <h2 className={`text-2xl ${baseClass}`}>{text}</h2>;
        case 3: return <h3 className={`text-xl ${baseClass}`}>{text}</h3>;
        case 4: return <h4 className={`text-lg ${baseClass}`}>{text}</h4>;
        default: return <h6 className={`text-base ${baseClass}`}>{text}</h6>;
    }
};

export function LessonContentRenderer({ components }: LessonContentRendererProps) {
    // إذا لم يكن هناك مكونات، نعرض رسالة واضحة
    if (!components || components.length === 0) {
        return (
            <div className="p-6 text-center border border-dashed rounded-lg">
                <p className="text-muted-foreground">Waiting for content generation...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 text-foreground pb-20 w-full max-w-full break-words">
            {components.map((component, index) => {
                const key = `${component.type}-${index}`;

                switch (component.type) {
                    case 'heading':
                        return <HeadingComponent key={key} level={component.level} text={component.text} />;

                    case 'text':
                        return (
                            <div key={key} className="text-base leading-7 text-foreground/90 mb-4 prose prose-zinc dark:prose-invert max-w-none break-words">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        pre: ({ node, ...props }) => (
                                            <div className="overflow-x-auto w-full max-w-full rounded-lg border bg-zinc-950 text-zinc-50 my-4">
                                                <pre {...props} className="p-4 min-w-max" />
                                            </div>
                                        ),
                                        code: ({ node, ...props }) => {
                                            // Check if it's an inline code block (no children or simple text)
                                            const isInline = !props.className?.includes('language-');
                                            return (
                                                <code {...props} className={`${isInline ? 'bg-muted px-1.5 py-0.5 rounded font-mono text-sm text-foreground' : 'font-mono text-sm'}`} />
                                            );
                                        }
                                    }}
                                >
                                    {component.text}
                                </ReactMarkdown>
                            </div>
                        );

                    case 'code':
                        return (
                            <div key={key} className="my-4 rounded-md overflow-hidden border bg-zinc-950 text-zinc-50 w-full max-w-full">
                                <div className="px-4 py-1 bg-zinc-800 text-xs text-zinc-400 uppercase select-none">
                                    {component.language}
                                </div>
                                <div className="p-4 overflow-x-auto">
                                    <pre className="font-mono text-sm">
                                        <code>{component.code}</code>
                                    </pre>
                                </div>
                            </div>
                        );

                    case 'list':
                        const ListTag = component.ordered ? 'ol' : 'ul';
                        return (
                            <ListTag key={key} className={`pl-6 my-4 space-y-2 ${component.ordered ? 'list-decimal' : 'list-disc'} w-full max-w-full`}>
                                {component.items.map((item: string, i: number) => (
                                    <li key={i} className="text-base text-foreground break-words">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ node, ...props }) => <span {...props} /> }}>
                                            {item}
                                        </ReactMarkdown>
                                    </li>
                                ))}
                            </ListTag>
                        );

                    case 'alert':
                        return (
                            <div key={key} className="p-4 my-4 border-l-4 border-primary bg-muted w-full max-w-full">
                                <div className="text-sm font-medium break-words">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ node, ...props }) => <span {...props} /> }}>
                                        {component.text}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        );

                    default:
                        return null;
                }
            })}
        </div>
    );
}
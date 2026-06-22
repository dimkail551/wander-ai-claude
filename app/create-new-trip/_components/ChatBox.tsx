"use client";
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Loader, Send } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTripStore, TripData } from '@/store/tripStore'
import { toast } from 'sonner'
import EmptyBoxState from './EmptyBoxState';
import GroupSizeUi from './GroupSizeUi';
import BudgetUi from './BudgetUi';
import SelectDays from './SelectDays';
import FinalUi from './FinalUi';

type Message = {
    role: string,
    content: string,
    ui?: string,
}

function ChatBox() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [generationFailed, setGenerationFailed] = useState(false);
    const lastFinalMessagesRef = useRef<Message[] | null>(null);

    const router = useRouter();
    const { setTripData, setTripId, tripId, setDestination, isGenerating, setIsGenerating } = useTripStore();
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const generateAndSaveTrip = async (allMessages: Message[]) => {
        lastFinalMessagesRef.current = allMessages;
        setIsGenerating(true);
        setGenerationFailed(false);
        try {
            const tripResult = await axios.post('/api/generate-trip', {
                messages: allMessages
            });

            setTripData(tripResult.data as TripData);

            // clerkId no longer sent — server gets it from the auth session
            const saveResult = await axios.post('/api/save-trip', {
                userPrompt: allMessages[0]?.content || 'Trip plan',
                tripData: tripResult.data
            });

            setTripId(saveResult.data.tripId);
        } catch {
            toast.error('Failed to generate trip. Please try again.');
            setGenerationFailed(true);
        } finally {
            setIsGenerating(false);
        }
    };

    const onSend = async (manualMsg?: string) => {
        const msgContent = manualMsg || userInput;
        if (!msgContent?.trim()) return;

        setLoading(true);
        setUserInput('');

        const newMsg: Message = { role: 'user', content: msgContent };
        const updatedMessages = [...messages, newMsg];
        setMessages(updatedMessages);

        try {
            const result = await axios.post('/api/aimodel', { messages: updatedMessages });

            const assistantMsg: Message = {
                role: 'assistant',
                content: result?.data?.resp,
                ui: result?.data?.ui
            };

            if (result?.data?.destination) {
                setDestination(result.data.destination);
            }

            const finalMessages = [...updatedMessages, assistantMsg];
            setMessages(finalMessages);

            if (result?.data?.ui?.toLowerCase().trim() === 'final') {
                generateAndSaveTrip(finalMessages);
            }
        } catch {
            toast.error('Something went wrong. Please try again.');
            setMessages(messages); // revert optimistic user message
        } finally {
            setLoading(false);
        }
    }

    const RenderGenerativeUi = (ui: string) => {
        const safeUi = ui?.toLowerCase().trim();

        if (!safeUi || safeUi === 'none') return null;

        if (safeUi.includes('duration') || safeUi.includes('days') || safeUi === 'tripduration') {
            return (
                <SelectDays
                    onSelectedOption={(v: string) => {
                        setUserInput(v);
                        onSend(v);
                    }}
                />
            );
        }

        if (safeUi.includes('group') || safeUi.includes('couple') || safeUi.includes('family') || safeUi === 'groupsize') {
            return (
                <GroupSizeUi
                    onSelectedOption={(v: string) => {
                        setUserInput(v);
                        onSend(v);
                    }}
                />
            );
        }

        if (safeUi.includes('budget') || safeUi.includes('cost')) {
            return (
                <BudgetUi
                    onSelectedOption={(v: string) => {
                        setUserInput(v);
                        onSend(v);
                    }}
                />
            );
        }

        if (safeUi.includes('final') || safeUi.includes('view')) {
            return (
                <FinalUi
                    isGenerating={!generationFailed && (isGenerating || !tripId)}
                    hasError={generationFailed}
                    onRetry={() => lastFinalMessagesRef.current && generateAndSaveTrip(lastFinalMessagesRef.current)}
                    viewTrip={() => tripId && router.push(`/view-trip/${tripId}`)}
                />
            );
        }

        return null;
    }

    return (
        <div className='h-[85vh] flex flex-col'>

            {messages.length === 0 &&
                <EmptyBoxState onSelectOption={(v: string) => onSend(v)} />
            }

            {/* message area */}
            <section className='flex-1 overflow-y-auto p-4'>
                {messages.map((msg: Message, index) => (
                    msg.role === 'user' ?
                        <div className='flex justify-end mt-2' key={index}>
                            <div className='max-w-[80%] bg-primary text-white px-4 py-2 rounded-lg'>
                                {msg.content}
                            </div>
                        </div> :
                        <div className='flex justify-start mt-2' key={index}>
                            <div className='max-w-[80%] bg-gray-100 text-black px-4 py-2 rounded-lg'>
                                <p className='whitespace-pre-wrap'>{msg.content}</p>
                                {msg.ui && <div className='mt-2'>
                                    {RenderGenerativeUi(msg.ui)}
                                </div>}
                            </div>
                        </div>
                ))}

                {loading && <div className='flex justify-start mt-2'>
                    <div className='bg-gray-100 text-black px-4 py-2 rounded-lg'>
                        <Loader className='animate-spin h-5 w-5' />
                    </div>
                </div>}
                <div ref={bottomRef} />
            </section>

            {/* Input Area */}
            <section className='p-4'>
                <div className='w-full'>
                    <div className='border rounded-2xl p-4 relative bg-white shadow-sm'>
                        <Textarea
                            placeholder='Start typing here...'
                            className='w-full h-24 bg-transparent border-none focus-visible:ring-0 shadow-none resize-none text-lg'
                            onChange={(event) => setUserInput(event.target.value)}
                            value={userInput}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    onSend();
                                }
                            }}
                        />
                        <Button size={'icon'} className='absolute bottom-4 right-4' onClick={() => onSend()} disabled={loading}>
                            <Send className='h-4 w-4' />
                        </Button>
                    </div>
                </div>
            </section>

        </div>
    )
}

export default ChatBox

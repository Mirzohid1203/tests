"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { TestQuestion, Subject } from "@/types";
import { toast } from "react-hot-toast";
import { Clock, ChevronRight, ChevronLeft, Flag, AlertTriangle, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ProtectedRoute from "@/components/ProtectedRoute";
import { cn } from "@/lib/utils";

export default function TakeTest() {
    const { subjectId } = useParams();
    const { user } = useAuth();
    const router = useRouter();

    const [subject, setSubject] = useState<Subject | null>(null);
    const [questions, setQuestions] = useState<TestQuestion[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchTestData = async () => {
            try {
                // Fetch Subject info
                const subjectDoc = await getDoc(doc(db, "subjects", subjectId as string));
                if (!subjectDoc.exists()) {
                    toast.error("Subject not found");
                    router.push("/dashboard");
                    return;
                }
                setSubject({ id: subjectDoc.id, ...subjectDoc.data() } as Subject);

                // Fetch Questions
                const q = query(collection(db, "tests"), where("subjectId", "==", subjectId));
                const questionsSnap = await getDocs(q);
                let questionsData = questionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as TestQuestion[];

                if (questionsData.length === 0) {
                    toast.error("No questions available for this subject");
                    router.push("/dashboard");
                    return;
                }

                // Randomize questions
                questionsData = questionsData.sort(() => Math.random() - 0.5);
                setQuestions(questionsData);

                // 1 minute per question
                setTimeLeft(questionsData.length * 60);
            } catch (error) {
                console.error("Error fetching test:", error);
            } finally {
                setLoading(false);
            }
        };

        if (subjectId) fetchTestData();
    }, [subjectId, router]);

    useEffect(() => {
        if (loading || timeLeft <= 0 || questions.length === 0) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [loading, timeLeft, questions]);

    const handleSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        let score = 0;
        questions.forEach((q, idx) => {
            if (answers[idx] === q.correctAnswer) {
                score++;
            }
        });

        try {
            const resultData = {
                userId: user!.uid,
                subjectId,
                subjectTitle: subject!.title,
                score,
                total: questions.length,
                timeSpent: (questions.length * 60) - timeLeft,
                createdAt: serverTimestamp(),
            };

            const docRef = await addDoc(collection(db, "results"), resultData);
            toast.success("Test submitted successfully!");
            router.push(`/result/${docRef.id}`);
        } catch (error) {
            toast.error("Failed to save result");
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds: number) => {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${min}:${sec.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-500 font-bold">Preparing your test...</p>
                </div>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 flex flex-col">
                {/* Test Header */}
                <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-6 py-4">
                    <div className="max-w-4xl mx-auto flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 leading-none">{subject?.title}</h2>
                            <p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">Question {currentIndex + 1} of {questions.length}</p>
                        </div>

                        <div className={cn(
                            "flex items-center gap-3 px-5 py-2.5 rounded-2xl font-mono text-xl font-bold transition-colors",
                            timeLeft < 60 ? "bg-rose-50 text-rose-600 animate-pulse" : "bg-slate-900 text-white"
                        )}>
                            <Clock className="h-5 w-5" />
                            {formatTime(timeLeft)}
                        </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="h-full bg-indigo-600"
                        />
                    </div>
                </header>

                <main className="flex-1 max-w-4xl mx-auto w-full p-6 md:p-10">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-8"
                        >
                            {/* Question */}
                            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                                <h3 className="text-2xl font-bold text-slate-900 mb-8 leading-relaxed">
                                    {currentQuestion.question}
                                </h3>

                                <div className="space-y-4">
                                    {currentQuestion.options.map((option, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setAnswers({ ...answers, [currentIndex]: idx })}
                                            className={cn(
                                                "w-full flex items-center gap-5 p-6 rounded-2xl border-2 text-left transition-all group",
                                                answers[currentIndex] === idx
                                                    ? "bg-indigo-50 border-indigo-600 ring-4 ring-indigo-50"
                                                    : "bg-white border-slate-100 hover:border-slate-200"
                                            )}
                                        >
                                            <div className={cn(
                                                "h-8 w-8 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors",
                                                answers[currentIndex] === idx ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                                            )}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className={cn(
                                                "text-lg font-medium",
                                                answers[currentIndex] === idx ? "text-indigo-900" : "text-slate-600"
                                            )}>
                                                {option}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Navigation */}
                            <div className="flex items-center justify-between gap-4">
                                <button
                                    onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                                    disabled={currentIndex === 0}
                                    className="px-6 py-4 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-white transition-all disabled:opacity-30 flex items-center gap-2"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                    Previous
                                </button>

                                {currentIndex === questions.length - 1 ? (
                                    <button
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        className="px-10 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center gap-2"
                                    >
                                        {isSubmitting ? "Submitting..." : (
                                            <>
                                                <CheckCircle2 className="h-5 w-5" />
                                                Finish & Submit
                                            </>
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                                        className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2"
                                    >
                                        Next Question
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Quick Nav Grid */}
                    <div className="mt-12 pt-8 border-t border-slate-200">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 ml-1">Test Map</p>
                        <div className="flex flex-wrap gap-2">
                            {questions.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentIndex(i)}
                                    className={cn(
                                        "h-10 w-10 rounded-xl font-bold text-xs transition-all border",
                                        currentIndex === i
                                            ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100 scale-110 z-10"
                                            : answers[i] !== undefined
                                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                                : "bg-white text-slate-400 border-slate-200 hover:border-indigo-300"
                                    )}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}

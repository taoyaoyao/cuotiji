import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera as CameraIcon,
  ImagePlus,
  Loader2,
  Plus,
  X,
  ChevronDown,
  CheckCircle2,
  Circle,
  ChevronRight,
} from "lucide-react";
import { useAppStore } from "@/store";
import { cn } from "@/utils/helpers";
import type { MistakeCause } from "@/types";

interface DetectedQuestion {
  id: string;
  region: { x: number; y: number; width: number; height: number };
  ocrText: string;
  selected: boolean;
}

const mistakeCauses: { value: MistakeCause; label: string; color: string }[] = [
  { value: "careless", label: "粗心大意", color: "#F59E0B" },
  { value: "knowledge_gap", label: "知识盲点", color: "#EF4444" },
  { value: "concept_confusion", label: "概念混淆", color: "#8B5CF6" },
  { value: "method_error", label: "方法错误", color: "#3B82F6" },
  { value: "calculation_error", label: "计算失误", color: "#EC4899" },
  { value: "misread", label: "审题不清", color: "#6366F1" },
];

type Step = "capture" | "select" | "edit";

export default function Camera() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const { subjects, chapters, knowledgePoints, addMistake } = useAppStore();

  const [mode, setMode] = useState<"single" | "multi">("single");
  const [step, setStep] = useState<Step>("capture");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isRecognizing, setIsRecognizing] = useState(false);

  const [detectedQuestions, setDetectedQuestions] = useState<DetectedQuestion[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [selectedKpIds, setSelectedKpIds] = useState<string[]>([]);
  const [mistakeCause, setMistakeCause] = useState<MistakeCause>("careless");
  const [myAnswer, setMyAnswer] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [solutionSteps, setSolutionSteps] = useState<string[]>([""]);
  const [difficulty, setDifficulty] = useState(3);
  const [source, setSource] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [showSubjectDropdown, setShowSubjectDropdown] = useState(false);
  const [showChapterDropdown, setShowChapterDropdown] = useState(false);
  const [showKpSelector, setShowKpSelector] = useState(false);

  const filteredChapters = chapters.filter((c) => c.subjectId === subjectId);
  const filteredKps = knowledgePoints.filter((kp) =>
    filteredChapters.some((c) => c.id === kp.chapterId)
  );

  const selectedCount = detectedQuestions.filter((q) => q.selected).length;

  const generateMockQuestions = useCallback((): DetectedQuestion[] => {
    if (mode === "single") {
      return [
        {
          id: "q-1",
          region: { x: 5, y: 5, width: 90, height: 90 },
          ocrText: "示例题目文本（OCR识别结果）",
          selected: true,
        },
      ];
    }
    return [
      {
        id: "q-1",
        region: { x: 5, y: 2, width: 90, height: 28 },
        ocrText: "1. 计算：(-3) × 4 ÷ (-2) + 1 = ?",
        selected: false,
      },
      {
        id: "q-2",
        region: { x: 5, y: 32, width: 90, height: 28 },
        ocrText: "2. 解方程：2(x - 3) = 5x + 1",
        selected: false,
      },
      {
        id: "q-3",
        region: { x: 5, y: 62, width: 90, height: 34 },
        ocrText: "3. 已知△ABC中，∠A=60°，∠B=45°，求∠C的度数。",
        selected: false,
      },
    ];
  }, [mode]);

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setCapturedImage(dataUrl);
      setIsRecognizing(true);

      setTimeout(() => {
        const questions = generateMockQuestions();
        setDetectedQuestions(questions);
        setIsRecognizing(false);

        if (mode === "single") {
          setStep("edit");
        } else {
          setStep("select");
        }
      }, 1500);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleQuestionSelection = (id: string) => {
    setDetectedQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, selected: !q.selected } : q
      )
    );
  };

  const selectAll = () => {
    const allSelected = detectedQuestions.every((q) => q.selected);
    setDetectedQuestions((prev) =>
      prev.map((q) => ({ ...q, selected: !allSelected }))
    );
  };

  const goToEdit = (index: number) => {
    setEditingIndex(index);
    const q = detectedQuestions[index];
    if (q) {
      setSubjectId("");
      setChapterId("");
      setSelectedKpIds([]);
      setMistakeCause("careless");
      setMyAnswer("");
      setCorrectAnswer("");
      setSolutionSteps([""]);
      setDifficulty(3);
      setSource("");
    }
    setStep("edit");
  };

  const handleSaveSingle = async () => {
    if (!subjectId) return;
    const ocrText = mode === "single" && detectedQuestions.length > 0
      ? detectedQuestions[0].ocrText
      : "";
    if (!ocrText) return;

    setIsSaving(true);
    try {
      await addMistake({
        imageUrl: capturedImage || "",
        ocrText,
        subjectId,
        chapterId,
        knowledgePointIds: selectedKpIds,
        mistakeCause,
        causeAnalysis: "",
        myAnswer,
        correctAnswer,
        solutionSteps: solutionSteps.filter((s) => s.trim()),
        difficulty,
        source,
        masteryLevel: "new",
        tags: [],
      });
      navigate("/mistakes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCurrentQuestion = async () => {
    if (editingIndex === null || !subjectId) return;
    const q = detectedQuestions[editingIndex];
    if (!q) return;

    setIsSaving(true);
    try {
      await addMistake({
        imageUrl: capturedImage || "",
        ocrText: q.ocrText,
        subjectId,
        chapterId,
        knowledgePointIds: selectedKpIds,
        mistakeCause,
        causeAnalysis: "",
        myAnswer,
        correctAnswer,
        solutionSteps: solutionSteps.filter((s) => s.trim()),
        difficulty,
        source,
        masteryLevel: "new",
        tags: [],
      });

      const remaining = detectedQuestions.filter(
        (dq, i) => i !== editingIndex && dq.selected
      );
      if (remaining.length > 0) {
        const nextIdx = detectedQuestions.findIndex(
          (dq, i) => i > editingIndex && dq.selected
        );
        if (nextIdx !== -1) {
          setEditingIndex(nextIdx);
          setSubjectId("");
          setChapterId("");
          setSelectedKpIds([]);
          setMyAnswer("");
          setCorrectAnswer("");
          setSolutionSteps([""]);
        } else {
          navigate("/mistakes");
        }
      } else {
        navigate("/mistakes");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
    setIsRecognizing(false);
    setDetectedQuestions([]);
    setEditingIndex(null);
    setStep("capture");
  };

  const toggleKp = (kpId: string) => {
    setSelectedKpIds((prev) =>
      prev.includes(kpId) ? prev.filter((id) => id !== kpId) : [...prev, kpId]
    );
  };

  const addStep = () => setSolutionSteps((prev) => [...prev, ""]);
  const updateStep = (index: number, value: string) =>
    setSolutionSteps((prev) => prev.map((s, i) => (i === index ? value : s)));
  const removeStep = (index: number) =>
    setSolutionSteps((prev) => prev.filter((_, i) => i !== index));

  const updateDetectedOcr = (id: string, text: string) => {
    setDetectedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ocrText: text } : q))
    );
  };

  const renderEditForm = (ocrText: string, onOcrChange: (v: string) => void, onSave: () => void, saveLabel: string) => (
    <div className="px-5 pb-8 space-y-5 max-h-[60vh] overflow-y-auto">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          OCR识别结果
        </label>
        <textarea
          value={ocrText}
          onChange={(e) => onOcrChange(e.target.value)}
          rows={3}
          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
        />
      </div>

      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">科目</label>
        <button
          onClick={() => { setShowSubjectDropdown(!showSubjectDropdown); setShowChapterDropdown(false); setShowKpSelector(false); }}
          className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
        >
          <span className={subjectId ? "text-gray-900" : "text-gray-400"}>
            {subjectId ? subjects.find((s) => s.id === subjectId)?.name : "请选择科目"}
          </span>
          <ChevronDown size={16} className={cn("text-gray-400 transition-transform", showSubjectDropdown && "rotate-180")} />
        </button>
        {showSubjectDropdown && (
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {subjects.map((s) => (
              <button
                key={s.id}
                onClick={() => { setSubjectId(s.id); setChapterId(""); setSelectedKpIds([]); setShowSubjectDropdown(false); }}
                className={cn("w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors", subjectId === s.id && "bg-accent/5 text-accent font-medium")}
              >
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {subjectId && filteredChapters.length > 0 && (
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">章节</label>
          <button
            onClick={() => { setShowChapterDropdown(!showChapterDropdown); setShowSubjectDropdown(false); setShowKpSelector(false); }}
            className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
          >
            <span className={chapterId ? "text-gray-900" : "text-gray-400"}>
              {chapterId ? filteredChapters.find((c) => c.id === chapterId)?.name : "请选择章节"}
            </span>
            <ChevronDown size={16} className={cn("text-gray-400 transition-transform", showChapterDropdown && "rotate-180")} />
          </button>
          {showChapterDropdown && (
            <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
              {filteredChapters.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { setChapterId(c.id); setSelectedKpIds([]); setShowChapterDropdown(false); }}
                  className={cn("w-full px-3 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors", chapterId === c.id && "bg-accent/5 text-accent font-medium")}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {filteredKps.length > 0 && (
        <div>
          <button
            onClick={() => { setShowKpSelector(!showKpSelector); setShowSubjectDropdown(false); setShowChapterDropdown(false); }}
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            知识点 {selectedKpIds.length > 0 && <span className="text-accent">({selectedKpIds.length})</span>}
          </button>
          {showKpSelector && (
            <div className="flex flex-wrap gap-2">
              {filteredKps.map((kp) => (
                <button
                  key={kp.id}
                  onClick={() => toggleKp(kp.id)}
                  className={cn("px-3 py-1.5 rounded-full text-xs font-medium transition-all", selectedKpIds.includes(kp.id) ? "bg-accent text-white" : "bg-gray-100 text-gray-600")}
                >
                  {kp.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">错因类型</label>
        <div className="grid grid-cols-3 gap-2">
          {mistakeCauses.map((mc) => (
            <button
              key={mc.value}
              onClick={() => setMistakeCause(mc.value)}
              className={cn("py-2 rounded-xl text-xs font-medium transition-all border", mistakeCause === mc.value ? "border-transparent text-white shadow-sm" : "bg-white border-gray-200 text-gray-600")}
              style={mistakeCause === mc.value ? { backgroundColor: mc.color } : undefined}
            >
              {mc.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">来源</label>
        <input
          type="text"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="如：期中考试、课后作业"
          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">我的答案</label>
        <textarea
          value={myAnswer}
          onChange={(e) => setMyAnswer(e.target.value)}
          rows={2}
          placeholder="填写你的答案"
          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">正确答案</label>
        <textarea
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(e.target.value)}
          rows={2}
          placeholder="填写正确答案"
          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">解题步骤</label>
        <div className="space-y-2">
          {solutionSteps.map((s, idx) => (
            <div key={idx} className="flex gap-2">
              <span className="flex items-center justify-center w-6 h-9 rounded-lg bg-accent/10 text-accent text-xs font-bold shrink-0">
                {idx + 1}
              </span>
              <input
                type="text"
                value={s}
                onChange={(e) => updateStep(idx, e.target.value)}
                placeholder={`第${idx + 1}步`}
                className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              {solutionSteps.length > 1 && (
                <button onClick={() => removeStep(idx)} className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-red-500 shrink-0">
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
          <button onClick={addStep} className="flex items-center gap-1.5 text-accent text-sm font-medium py-1">
            <Plus size={16} />
            添加步骤
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">难度：{difficulty}</label>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">简单</span>
          <input type="range" min={1} max={5} value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))} className="flex-1 accent-accent" />
          <span className="text-xs text-gray-400">困难</span>
        </div>
      </div>

      <button
        onClick={onSave}
        disabled={!subjectId || isSaving}
        className={cn(
          "w-full py-3.5 rounded-xl text-white font-medium text-sm transition-all",
          subjectId && !isSaving ? "bg-accent active:scale-[0.98]" : "bg-gray-300 cursor-not-allowed"
        )}
      >
        {isSaving ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 size={16} className="animate-spin" />
            保存中...
          </span>
        ) : saveLabel}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="flex items-center h-12 px-4">
          <button
            onClick={() => {
              if (step === "edit" && mode === "multi") {
                setStep("select");
                setEditingIndex(null);
              } else if (step !== "capture") {
                setStep("capture");
              } else {
                navigate(-1);
              }
            }}
            className="p-1 -ml-1"
          >
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
          <h1 className="flex-1 text-center text-base font-semibold text-gray-900 pr-7">
            {step === "capture" ? "拍照识别" : step === "select" ? "选择题目" : "编辑错题"}
          </h1>
          {step === "select" && (
            <button onClick={selectAll} className="text-sm text-accent font-medium">
              {detectedQuestions.every((q) => q.selected) ? "取消全选" : "全选"}
            </button>
          )}
        </div>
      </header>

      {step === "capture" && (
        <>
          <div className="px-4 pt-3 pb-2">
            <div className="flex bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setMode("single")}
                className={cn("flex-1 py-2.5 rounded-lg text-sm font-medium transition-all", mode === "single" ? "bg-white text-accent shadow-sm" : "text-gray-500")}
              >
                单题识别
              </button>
              <button
                onClick={() => setMode("multi")}
                className={cn("flex-1 py-2.5 rounded-lg text-sm font-medium transition-all", mode === "multi" ? "bg-white text-accent shadow-sm" : "text-gray-500")}
              >
                多题识别
              </button>
            </div>
          </div>

          <div className="px-4 pb-4 flex-1">
            {!capturedImage ? (
              <div className="relative aspect-[4/3] bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center">
                <div className="absolute inset-6 border-2 border-dashed border-blue-400/50 rounded-xl pointer-events-none" />
                <div className="flex flex-col items-center gap-3 text-gray-500">
                  <CameraIcon size={48} strokeWidth={1.2} />
                  <span className="text-sm">点击下方按钮拍照或选择图片</span>
                  {mode === "multi" && (
                    <span className="text-xs text-gray-600">多题模式：自动识别图片中的多道题目</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                <img src={capturedImage} alt="captured" className="w-full h-full object-cover" />
                <div className="absolute inset-4 border-2 border-dashed border-blue-400/60 rounded-xl pointer-events-none" />
                {isRecognizing && (
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2">
                    <Loader2 size={32} className="text-white animate-spin" />
                    <span className="text-white text-sm">
                      {mode === "multi" ? "正在识别多道题目..." : "识别中..."}
                    </span>
                  </div>
                )}
                <button onClick={resetCapture} className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center">
                  <X size={16} className="text-white" />
                </button>
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageCapture} className="hidden" />
              <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleImageCapture} className="hidden" />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-accent text-white rounded-xl font-medium text-sm active:scale-[0.98] transition-transform"
              >
                <CameraIcon size={18} />
                拍照
              </button>
              <button
                onClick={() => galleryInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium text-sm active:scale-[0.98] transition-transform"
              >
                <ImagePlus size={18} />
                从相册选择
              </button>
            </div>
          </div>
        </>
      )}

      {step === "select" && capturedImage && (
        <div className="flex-1 flex flex-col">
          <div className="px-4 pt-3">
            <div className="relative rounded-2xl overflow-hidden bg-gray-900">
              <img src={capturedImage} alt="captured" className="w-full object-contain max-h-[45vh]" />
              {detectedQuestions.map((q) => {
                const r = q.region;
                return (
                  <button
                    key={q.id}
                    onClick={() => toggleQuestionSelection(q.id)}
                    className="absolute transition-all duration-200"
                    style={{
                      left: `${r.x}%`,
                      top: `${r.y}%`,
                      width: `${r.width}%`,
                      height: `${r.height}%`,
                    }}
                  >
                    <div
                      className={cn(
                        "w-full h-full rounded-lg border-2 transition-all duration-200 flex items-start justify-end p-1.5",
                        q.selected
                          ? "border-accent bg-accent/15"
                          : "border-white/60 bg-black/10 hover:border-white"
                      )}
                    >
                      {q.selected ? (
                        <CheckCircle2 size={22} className="text-accent drop-shadow-md" fill="white" />
                      ) : (
                        <Circle size={22} className="text-white/80 drop-shadow-md" />
                      )}
                    </div>
                    <span className={cn(
                      "absolute top-1 left-1.5 text-xs font-bold px-1.5 py-0.5 rounded",
                      q.selected ? "bg-accent text-white" : "bg-black/50 text-white"
                    )}>
                      {detectedQuestions.indexOf(q) + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-4 pt-3 pb-2">
            <p className="text-sm text-gray-500 text-center">
              点击题目区域选择要添加的错题，可选择多题
            </p>
          </div>

          <div className="flex-1 px-4 pt-2 pb-4 space-y-2 overflow-y-auto">
            {detectedQuestions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => {
                  if (!q.selected) toggleQuestionSelection(q.id);
                  goToEdit(idx);
                }}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                  q.selected ? "bg-accent/5 border border-accent/20" : "bg-white border border-gray-200"
                )}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); toggleQuestionSelection(q.id); }}
                  className="shrink-0"
                >
                  {q.selected ? (
                    <CheckCircle2 size={22} className="text-accent" />
                  ) : (
                    <Circle size={22} className="text-gray-300" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn(
                      "text-xs font-bold px-1.5 py-0.5 rounded",
                      q.selected ? "bg-accent text-white" : "bg-gray-200 text-gray-500"
                    )}>
                      第{idx + 1}题
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-2">{q.ocrText}</p>
                </div>
                <ChevronRight size={18} className="text-gray-300 shrink-0" />
              </button>
            ))}
          </div>

          <div className="sticky bottom-0 bg-white border-t border-gray-100 px-4 py-3 safe-bottom">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <span className="text-sm text-gray-500">
                  已选择 <span className="text-accent font-bold">{selectedCount}</span> 道题目
                </span>
              </div>
              <button
                onClick={() => {
                  if (selectedCount > 0) {
                    const firstSelected = detectedQuestions.findIndex((q) => q.selected);
                    if (firstSelected !== -1) goToEdit(firstSelected);
                  }
                }}
                disabled={selectedCount === 0}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-white font-medium text-sm transition-all",
                  selectedCount > 0 ? "bg-accent active:scale-[0.98]" : "bg-gray-300 cursor-not-allowed"
                )}
              >
                编辑选中题目
              </button>
            </div>
          </div>
        </div>
      )}

      {step === "edit" && (
        <div className="flex-1 flex flex-col">
          {mode === "multi" && editingIndex !== null && detectedQuestions[editingIndex] && (
            <div className="px-4 pt-3 pb-2">
              <div className="flex items-center gap-2 bg-accent/5 rounded-xl px-3 py-2.5">
                <span className="bg-accent text-white text-xs font-bold px-2 py-0.5 rounded">
                  第{editingIndex + 1}题
                </span>
                <p className="text-sm text-gray-700 line-clamp-1 flex-1">
                  {detectedQuestions[editingIndex].ocrText}
                </p>
                {detectedQuestions.filter((q) => q.selected).length > 1 && (
                  <span className="text-xs text-accent font-medium shrink-0">
                    {detectedQuestions.filter((q, i) => q.selected && i <= editingIndex).length}/{detectedQuestions.filter((q) => q.selected).length}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex-1">
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mt-3 mb-2" />
            {mode === "single" && detectedQuestions.length > 0
              ? renderEditForm(
                  detectedQuestions[0].ocrText,
                  (v) => updateDetectedOcr(detectedQuestions[0].id, v),
                  handleSaveSingle,
                  "保存错题"
                )
              : mode === "multi" && editingIndex !== null && detectedQuestions[editingIndex]
              ? renderEditForm(
                  detectedQuestions[editingIndex].ocrText,
                  (v) => updateDetectedOcr(detectedQuestions[editingIndex!].id, v),
                  handleSaveCurrentQuestion,
                  detectedQuestions.filter((q) => q.selected).length > 1
                    ? `保存并继续 (${detectedQuestions.filter((q, i) => q.selected && i <= editingIndex!).length}/${detectedQuestions.filter((q) => q.selected).length})`
                    : "保存错题"
                )
              : null
            }
          </div>
        </div>
      )}
    </div>
  );
}

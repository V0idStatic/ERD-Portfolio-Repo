"use client";

import {
  addEdge,
  Background,
  BackgroundVariant,
  Connection,
  ConnectionMode,
  Controls,
  Edge,
  EdgeLabelRenderer,
  EdgeProps,
  getSmoothStepPath,
  getNodesBounds,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  NodeResizer,
  NodeToolbar,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  ViewportPortal,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useUpdateNodeInternals,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Banknote,
  BellRing,
  BookOpenCheck,
  BriefcaseBusiness,
  Bot,
  BrainCircuit,
  Check,
  ChartNoAxesCombined,
  ChartPie,
  ChevronDown,
  CircleHelp,
  Cloud,
  Globe2,
  Copy,
  Database,
  Download,
  FolderOpen,
  FileText,
  GitBranch,
  GraduationCap,
  HardDrive,
  History as HistoryIcon,
  KeyRound,
  LayoutDashboard,
  Landmark,
  LockKeyhole,
  Layers3,
  ShieldCheck,
  ShieldAlert,
  List,
  LoaderCircle,
  MessageCircle,
  MessageCircleCheck,
  Send,
  Maximize2,
  MessageSquareText,
  Monitor,
  MousePointer2,
  Network,
  Hand,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCcw,
  Repeat,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  Route,
  Server,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Highlighter,
  Eraser,
  Smartphone,
  Trash2,
  TrendingUp,
  UserRound,
  UserRoundCheck,
  Workflow,
  X,
Type,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toBlob, toCanvas, toPng } from "html-to-image";
import { EMBEDDED_FONTS_CSS } from "./embeddedFonts";
import type { ComponentType, CSSProperties, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from "react";
import { Fragment, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import DashboardHome, { setLocalStorageItem } from "./DashboardHome";
import { anchorConnectorJoints } from "./connectorRouting";
import { computeGappedPolyline, getLabelClipBox, type BoundingBox2D } from "./connectorLabels";
import {
  DFD_PROCESS_3_1_PAGE_ID,
  DFD_PROCESS_3_1_PAGE_NAME,
  DFD_WORKSPACE_ID,
  dfdProcess31Diagram,
} from "./dfd-process-3-1";

type NodeShape =
  | "service"
  | "decision"
  | "database"
  | "data-store"
  | "fishbone-branch"
  | "fishbone-circle"
  | "fishbone-spine"
  | "fishbone-template"
  | "cloud"
  | "terminal"
  | "predefined-process"
  | "circle"
  | "pentagon"
  | "callout"
  | "arrow"
  | "hexagon"
  | "triangle"
  | "star"
  | "parallelogram"
  | "document"
  | "header-card"
  | "side-panel"
  | "left-panel"
  | "legend"
  | "legend-key"
  | "text"
  | "comment"
  | "group";
const docsPaperSizes = {
  "landscape-letter": { width: 3000, height: 2250, label: "Letter landscape" },
  "landscape-a4": { width: 3208, height: 2180, label: "A4 landscape" },
};
type DocsExportMode = "full-design" | keyof typeof docsPaperSizes;
type DiagramPage = { id: string; name: string; deletedAt?: string };
type DiagramCommentReply = { id: string; author: string; text: string; createdAt: string };
type DiagramComment = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  position: { x: number; y: number };
  replies: DiagramCommentReply[];
  resolved?: boolean;
};
type DeleteIntent = { page: DiagramPage; mode: "trash" | "permanent" };
type EdgeBend = { x: number; y: number };
type ConnectorLineStyle = "solid" | "dashed" | "flow-dot";
type EdgeLabelOrientation = "auto" | "horizontal" | "vertical" | "vertical-up" | "vertical-down";
type ErdCardinality = "default" | "one" | "zero-or-one" | "many" | "one-or-many" | "zero-or-many";
type ErdColumn = { id: string; name: string };
type DiagramHistoryEntry = {
  id: string;
  timestamp: string;
  summary: string;
  nodes: ArchitectureNode[];
  edges: Edge[];
};
type NodeIcon =
  | "play"
  | "app"
  | "input"
  | "decision"
  | "storage"
  | "server"
  | "session"
  | "brain"
  | "route"
  | "database"
  | "workflow"
  | "worker"
  | "bot"
  | "memory"
  | "dashboard"
  | "alert"
  | "sparkles"
  | "user"
  | "check";
type NodeTone = "cyan" | "violet" | "amber" | "emerald" | "slate" | "rose" | "black";
type ComponentCategory = "service" | "shape" | "flowchart" | "erd" | "fishbone";
type ComponentTextTarget = "title" | "description" | "header";
type ComponentTextStyle = Pick<CSSProperties, "color" | "fontFamily" | "fontStyle" | "fontWeight" | "textAlign" | "textDecoration">;

type ArchitectureNodeData = {
  label: string;
  description?: string;
  titleSize?: number;
  descriptionSize?: number;
  headerSize?: number;
  shape: NodeShape;
  icon: NodeIcon;
  tone: NodeTone;
  componentCategory?: ComponentCategory;
  legendColor?: string;
  legendOpacity?: number;
  legendNodeIds?: string[];
  legendEntries?: LegendKeyEntry[];
  legendOrientation?: "vertical" | "horizontal" | "auto";
  rotation?: number;
  onFlipOrientation?: () => void;
  _animState?: "inactive" | "active" | "completed";
  editing?: boolean;
  fontWeight?: CSSProperties["fontWeight"];
  fontStyle?: CSSProperties["fontStyle"];
  fontFamily?: CSSProperties["fontFamily"];
  titleTextStyle?: ComponentTextStyle;
  descriptionTextStyle?: ComponentTextStyle;
  headerText?: string;
  headerTextStyle?: ComponentTextStyle;
  headerColor?: string;
  leftPanelColor?: string;
  rightPanelColor?: string;
  panelSide?: "left" | "right";
  editingTextTarget?: ComponentTextTarget;
  showTitle?: boolean;
  showDescription?: boolean;
  showAreaLabel?: boolean;
  autoGrowWithText?: boolean;
  onLabelChange?: (value: string) => void;
  onEditingChange?: (editing: boolean) => void;
  onTextStyleChange?: (patch: Partial<ArchitectureNodeData>) => void;
  onTextEditingChange?: (target: ComponentTextTarget) => void;
  commentId?: string;
  serviceLogo?: string;
  serviceSymbol?: "mobile" | "user" | "vector" | "computer" | "server" | "security" | "cloud" | "domain" | "auth" | "protection" | "ai" | "cashflow" | "business-permit" | "business-owner" | "scoring" | "levels" | "analytics" | "confidence-up" | "current-access" | "fraud" | "received-guidance" | "process" | "financial-organization" | "business-literacy" | "business-leverage" | "resolve-concern";
  hideIcon?: boolean;
  fillColor?: string;
  fillOpacity?: number;
  outlineColor?: string;
  outlineStyle?: "solid" | "dashed" | "small-dashed";
  erdColumns?: Array<ErdColumn | string>;
  erdExpanded?: boolean;
  onErdExpandedChange?: (expanded: boolean) => void;
  fishboneLineCount?: number;
  fishboneLabels?: string[];
  fishboneSide?: "top" | "bottom";
  fishboneCircleIconMode?: boolean;
  fishboneCategoryCount?: number;
  fishboneEndMarker?: "arrow" | "circle";
  fishboneLineLengths?: number[];
  fishboneLabelSizes?: number[];
  fishboneTextSize?: number;
  fishboneCircleTextSize?: number;
  fishboneCircleTextBold?: boolean;
  connectorCount?: number;
  topConnectorCount?: number;
  bottomConnectorCount?: number;
  leftConnectorCount?: number;
  rightConnectorCount?: number;
};

const normalizeErdColumns = (columns?: Array<ErdColumn | string>): ErdColumn[] =>
  (columns ?? []).map((column, index) => typeof column === "string"
    ? { id: `legacy-column-${index}`, name: column }
    : column);

type LegendKeyEntry = {
  id: string;
  label: string;
  color: string;
  count: number;
};

type LegendDraft = {
  label: string;
  color: string;
  opacity: number;
  nodeIds: string[];
};

type ArchitectureNode = Node<ArchitectureNodeData, "architecture">;
type CanvasSnapshot = { nodes: ArchitectureNode[]; edges: Edge[] };
type AlignmentGuide = {
  axis: "x" | "y";
  position: number;
  start: number;
  end: number;
};
type AnnotationTool = "pen" | "highlighter" | "eraser";
type AnnotationStroke = {
  id: string;
  tool: Exclude<AnnotationTool, "eraser">;
  points: { x: number; y: number }[];
  color: string;
  thickness: number;
  opacity: number;
};
type AnnotationConfig = { color: string; thickness: number; opacity: number };
const ANNOTATION_COLORS = [
  "#ffffff", "#94a3b8", "#111827", "#38bdf8", "#f59e0b", "#fde68a",
  "#facc15", "#34d399", "#7dd3fc", "#f0abfc", "#ec4899", "#f43f5e",
  "#8b5cf6", "#0ea5e9", "#f97316", "#eab308", "#10b981", "#d946ef",
];

const CONNECTOR_COUNT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20] as const;

type AnimationStep = {
  id: string;
  elementIds: string[];
  duration: number;
  delayAfter: number;
};

type AnimationSequence = {
  id: string;
  name: string;
  loop: boolean;
  playbackSpeed: number;
  steps: AnimationStep[];
};

const iconMap: Record<NodeIcon, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  play: Play,
  app: GraduationCap,
  input: MessageSquareText,
  decision: GitBranch,
  storage: HardDrive,
  server: Server,
  session: UserRound,
  brain: BrainCircuit,
  route: Route,
  database: Database,
  workflow: Workflow,
  worker: Zap,
  bot: Bot,
  memory: Cloud,
  dashboard: LayoutDashboard,
  alert: BellRing,
  sparkles: Sparkles,
  user: UserRound,
  check: Check,
};

const textSelectionOffsets = new Map<string, { start: number; end: number }>();

function TextNodeCard({
  id,
  data,
  selected,
  animState,
}: {
  id: string;
  data: ArchitectureNodeData;
  selected?: boolean;
  animState?: "inactive" | "active" | "completed";
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [formatMenu, setFormatMenu] = useState<"size" | "font" | null>(null);
  const [selectionFormat, setSelectionFormat] = useState<{
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    fontStyle?: string;
  }>({});

  const rangeIsInEditor = useCallback((range: Range) => {
    const editor = editorRef.current;
    return Boolean(editor && editor.contains(range.startContainer) && editor.contains(range.endContainer));
  }, []);

  const paintSavedSelection = useCallback((range: Range) => {
    const cssHighlights = (CSS as unknown as { highlights?: { set: (name: string, highlight: unknown) => void } }).highlights;
    const HighlightConstructor = (globalThis as unknown as { Highlight?: new (...ranges: Range[]) => unknown }).Highlight;
    if (!cssHighlights || !HighlightConstructor) return;
    cssHighlights.set("text-format-selection", new HighlightConstructor(range.cloneRange()));
  }, []);

  const rememberRange = useCallback((range: Range) => {
    const editor = editorRef.current;
    if (!editor || !rangeIsInEditor(range) || range.collapsed) return;
    const beforeStart = document.createRange();
    beforeStart.selectNodeContents(editor);
    beforeStart.setEnd(range.startContainer, range.startOffset);
    const beforeEnd = document.createRange();
    beforeEnd.selectNodeContents(editor);
    beforeEnd.setEnd(range.endContainer, range.endOffset);
    textSelectionOffsets.set(id, { start: beforeStart.toString().length, end: beforeEnd.toString().length });
    savedRangeRef.current = range.cloneRange();
    paintSavedSelection(savedRangeRef.current);
    const selectionElement = range.startContainer instanceof HTMLElement
      ? range.startContainer
      : range.startContainer.parentElement;
    if (selectionElement) {
      const computed = window.getComputedStyle(selectionElement);
      setSelectionFormat({
        fontSize: Number.parseFloat(computed.fontSize),
        fontFamily: computed.fontFamily,
        fontWeight: computed.fontWeight,
        fontStyle: computed.fontStyle,
      });
    }
  }, [id, paintSavedSelection, rangeIsInEditor]);

  const rangeFromSavedOffsets = useCallback(() => {
    const editor = editorRef.current;
    const offsets = textSelectionOffsets.get(id);
    if (!editor || !offsets || offsets.start === offsets.end) return null;
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let cursor = 0;
    let startSet = false;
    let textNode = walker.nextNode();
    while (textNode) {
      const length = textNode.textContent?.length ?? 0;
      const nextCursor = cursor + length;
      if (!startSet && offsets.start <= nextCursor) {
        range.setStart(textNode, Math.max(0, offsets.start - cursor));
        startSet = true;
      }
      if (startSet && offsets.end <= nextCursor) {
        range.setEnd(textNode, Math.max(0, offsets.end - cursor));
        return range;
      }
      cursor = nextCursor;
      textNode = walker.nextNode();
    }
    return null;
  }, [id]);

  useEffect(() => {
    if (!formatMenu) return;
    const range = rangeFromSavedOffsets();
    if (!range) return;
    savedRangeRef.current = range;
    paintSavedSelection(range);
  }, [formatMenu, paintSavedSelection, rangeFromSavedOffsets]);

  useEffect(() => {
    if (!data.editing || !editorRef.current) return;

    const editor = editorRef.current;
    const frame = window.requestAnimationFrame(() => {
      editor.focus({ preventScroll: true });

      // A contentEditable element can be focused without receiving a caret.
      // Put it at the end so a freshly placed (or double-clicked) text node is
      // immediately ready for typing.
      const selection = window.getSelection();
      if (!selection || !document.contains(editor)) return;
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [data.editing]);

  useEffect(() => {
    if (editorRef.current && editorRef.current !== document.activeElement) {
      const currentHtml = editorRef.current.innerHTML;
      const target = data.label || "";
      const targetHtml = target && !/<[a-z][\s\S]*>/i.test(target) ? target.replace(/\r\n/g, "<br>") : target;
      if (currentHtml !== targetHtml) {
        editorRef.current.innerHTML = targetHtml;
      }
    }
  }, [data.label]);

  useEffect(() => {
    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
      try {
        const range = sel.getRangeAt(0);
        if (rangeIsInEditor(range)) {
          if (!range.collapsed && range.toString().trim().length > 0) rememberRange(range);
        }
      } catch {
        // ignore selection error
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [rangeIsInEditor, rememberRange]);

  const saveSelection = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current) {
      try {
        const range = sel.getRangeAt(0);
        if (rangeIsInEditor(range)) {
          if (!range.collapsed && range.toString().trim().length > 0) rememberRange(range);
        }
      } catch {
        // ignore
      }
    }
  }, [rangeIsInEditor, rememberRange]);

  const restoreSelection = useCallback((range: Range) => {
    // Native form controls (especially <select>) clear the browser selection
    // after their change event. Restore it on the next frame, after that
    // default behavior has finished, so the user keeps seeing their highlight.
    requestAnimationFrame(() => {
      if (!rangeIsInEditor(range)) return;
      try {
        const selection = window.getSelection();
        if (!selection) return;
        selection.removeAllRanges();
        selection.addRange(range);
      } catch {
        // The node may have been removed before the animation frame runs.
      }
    });
  }, [rangeIsInEditor]);

  const applyFormat = useCallback(
    (property: "fontSize" | "fontFamily" | "fontWeight" | "fontStyle" | "color", value: string) => {
      if (!editorRef.current) return;

      const sel = window.getSelection();
      let range: Range | null = null;

      if (sel && sel.rangeCount > 0) {
        try {
          const r = sel.getRangeAt(0);
          if (rangeIsInEditor(r) && !r.collapsed && r.toString().trim().length > 0) {
            range = r;
          }
        } catch {
          // ignore
        }
      }
      if (!range && savedRangeRef.current && rangeIsInEditor(savedRangeRef.current) && !savedRangeRef.current.collapsed) {
        range = savedRangeRef.current;
      }
      if (!range) range = rangeFromSavedOffsets();

      // Never fall back to the whole text box when the user made a character
      // selection. If its DOM Range was replaced, the saved offsets above are
      // the only valid formatting target.
      if (!range && textSelectionOffsets.has(id)) return;

      const hasTextSelection = range && !range.collapsed && rangeIsInEditor(range);

      if (hasTextSelection && range) {
        const contents = range.extractContents();
        const span = document.createElement("span");

        if (property === "fontSize") span.style.fontSize = value;
        else if (property === "fontFamily") span.style.fontFamily = value;
        else if (property === "fontWeight") span.style.fontWeight = value;
        else if (property === "fontStyle") span.style.fontStyle = value;
        else if (property === "color") span.style.color = value;

        span.appendChild(contents);

        // Remove only the property being replaced from nested formatting
        // spans. This must happen after the extracted content is appended;
        // otherwise an older inner style overrides the user's new choice.
        span.querySelectorAll("*").forEach((el) => {
          if (el instanceof HTMLElement) {
            if (property === "fontSize") el.style.fontSize = "";
            else if (property === "fontFamily") el.style.fontFamily = "";
            else if (property === "fontWeight") el.style.fontWeight = "";
            else if (property === "fontStyle") el.style.fontStyle = "";
            else if (property === "color") el.style.color = "";
          }
        });
        range.insertNode(span);

        if (sel) {
          try {
            sel.removeAllRanges();
            const newRange = document.createRange();
            newRange.selectNodeContents(span);
            sel.addRange(newRange);
            savedRangeRef.current = newRange.cloneRange();
            rememberRange(savedRangeRef.current);
            restoreSelection(savedRangeRef.current);
          } catch {
            // ignore
          }
        }

        const newHtml = editorRef.current.innerHTML;
        data.onLabelChange?.(newHtml);
      } else {
        setSelectionFormat({});
        if (property === "fontSize") {
          const numeric = parseInt(value, 10);
          data.onTextStyleChange?.({ titleSize: numeric });
          if (editorRef.current) {
            editorRef.current.style.fontSize = value;
          }
        } else if (property === "fontFamily") {
          data.onTextStyleChange?.({ fontFamily: value || undefined });
          if (editorRef.current) {
            editorRef.current.style.fontFamily = value;
          }
        } else if (property === "fontWeight") {
          data.onTextStyleChange?.({ fontWeight: value as any });
          if (editorRef.current) {
            editorRef.current.style.fontWeight = value;
          }
        } else if (property === "fontStyle") {
          data.onTextStyleChange?.({ fontStyle: value as any });
          if (editorRef.current) {
            editorRef.current.style.fontStyle = value;
          }
        } else if (property === "color") {
          data.onTextStyleChange?.({ legendColor: value });
          if (editorRef.current) {
            editorRef.current.style.color = value;
          }
        }
      }
    },
    [data, id, rangeFromSavedOffsets, rangeIsInEditor, rememberRange, restoreSelection],
  );

  const toggleBold = useCallback(() => {
    saveSelection();
    let isBold = data.fontWeight === 700;
    const sel = window.getSelection();
    const r = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : savedRangeRef.current;
    if (r && rangeIsInEditor(r) && !r.collapsed) {
      const parentEl = r.commonAncestorContainer instanceof HTMLElement ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
      if (parentEl) {
        const computed = window.getComputedStyle(parentEl).fontWeight;
        isBold = computed === "700" || computed === "bold" || parentEl.style.fontWeight === "700";
      }
    }
    applyFormat("fontWeight", isBold ? "400" : "700");
  }, [applyFormat, data.fontWeight, rangeIsInEditor, saveSelection]);

  const toggleItalic = useCallback(() => {
    saveSelection();
    let isItalic = data.fontStyle === "italic";
    const sel = window.getSelection();
    const r = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : savedRangeRef.current;
    if (r && rangeIsInEditor(r) && !r.collapsed) {
      const parentEl = r.commonAncestorContainer instanceof HTMLElement ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
      if (parentEl) {
        const computed = window.getComputedStyle(parentEl).fontStyle;
        isItalic = computed === "italic" || parentEl.style.fontStyle === "italic";
      }
    }
    applyFormat("fontStyle", isItalic ? "normal" : "italic");
  }, [applyFormat, data.fontStyle, rangeIsInEditor, saveSelection]);

  const defaultFontSize = data.titleSize ?? 16;
  const defaultFontFamily = data.fontFamily ?? "";
  const defaultColor = data.legendColor ?? "#334155";
  const defaultWeight = data.fontWeight ?? 400;
  const defaultStyle = data.fontStyle ?? "normal";
  const displayedFontSize = selectionFormat.fontSize ?? defaultFontSize;
  const displayedFontFamily = selectionFormat.fontFamily ?? defaultFontFamily;
  const displayedWeight = selectionFormat.fontWeight ?? String(defaultWeight);
  const displayedStyle = selectionFormat.fontStyle ?? defaultStyle;

  return (
    <div
      className={`architecture-node shape-text ${selected ? "is-selected" : ""} ${animState ? `anim-${animState}` : ""}`}
      style={
        {
          "--node-title-size": `${defaultFontSize}px`,
          "--node-description-size": `${data.descriptionSize ?? 12}px`,
        } as CSSProperties
      }
    >
      <NodeResizer
        minWidth={60}
        minHeight={24}
        isVisible={selected}
        color="#0ea5c6"
        handleStyle={{ width: 8, height: 8, borderRadius: 3 }}
      />
      <div
        ref={editorRef}
        className="text-node-content nodrag nopan"
        contentEditable
        tabIndex={0}
        suppressContentEditableWarning
        data-placeholder="Type something"
        style={{
          fontSize: `${defaultFontSize}px`,
          color: defaultColor,
          fontWeight: defaultWeight,
          fontStyle: defaultStyle,
          fontFamily: defaultFontFamily,
        }}
        onPointerDown={(event) => {
          if (selected) event.stopPropagation();
        }}
        onClick={(event) => {
          event.stopPropagation();
          event.currentTarget.focus({ preventScroll: true });
        }}
        onFocus={() => {
          data.onEditingChange?.(true);
          const selection = window.getSelection();
          if (selection?.isCollapsed) {
            textSelectionOffsets.delete(id);
            savedRangeRef.current = null;
            setSelectionFormat({});
            (CSS as unknown as { highlights?: { delete: (name: string) => void } }).highlights?.delete("text-format-selection");
          }
        }}
        onInput={(event) => {
          const html = event.currentTarget.innerHTML;
          data.onLabelChange?.(html);
        }}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        onSelect={saveSelection}
        onBlur={() => {
          saveSelection();
          data.onEditingChange?.(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            editorRef.current?.blur();
            data.onEditingChange?.(false);
          }
        }}
      />
      <NodeToolbar
        nodeId={id}
        isVisible={selected}
        position={Position.Top}
        offset={10}
        className="text-format-toolbar nodrag nopan"
        // A native select takes focus before its change event. Capture the text
        // range first, so formatting continues to target only the highlighted text.
        onPointerDownCapture={(event) => {
          saveSelection();
          // Prevent toolbar buttons from taking editor focus on pointer down.
          // That focus transfer is what clears a character-level selection.
          if (event.target instanceof HTMLElement && event.target.closest("button")) {
            event.preventDefault();
          }
        }}
        onMouseDownCapture={saveSelection}
      >
        <div className="text-format-menu">
          <button
            type="button"
            className="text-format-menu-trigger text-size-trigger"
            aria-label="Text size"
            aria-expanded={formatMenu === "size"}
            onMouseDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
              saveSelection();
            }}
            onClick={() => setFormatMenu((menu) => menu === "size" ? null : "size")}
          >
            {Number.isInteger(displayedFontSize) ? displayedFontSize : displayedFontSize.toFixed(1)}px <ChevronDown size={14} />
          </button>
          {formatMenu === "size" ? <div className="text-format-menu-list" role="menu" aria-label="Text size options">
            {[8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 112, 128].map((size) => (
              <button key={size} type="button" role="menuitem" onMouseDown={(event) => { event.preventDefault(); saveSelection(); }} onClick={() => { applyFormat("fontSize", `${size}px`); setFormatMenu(null); }}>{size}px</button>
            ))}
          </div> : null}
        </div>
        <span className="text-toolbar-divider" aria-hidden="true">
          |
        </span>
        <div className="text-format-menu">
          <button
            type="button"
            className="text-format-menu-trigger text-font-family-select"
            aria-label="Font family"
            aria-expanded={formatMenu === "font"}
            onMouseDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
              saveSelection();
            }}
            onClick={() => setFormatMenu((menu) => menu === "font" ? null : "font")}
          >
            {displayedFontFamily.includes("Times New Roman") ? "Times New Roman" : displayedFontFamily ? displayedFontFamily.split(",")[0].replace(/['"]/g, "") : "System"} <ChevronDown size={14} />
          </button>
          {formatMenu === "font" ? <div className="text-format-menu-list text-font-menu-list" role="menu" aria-label="Font family options">
            {[
              ["", "System"],
              ["Inter, Arial, sans-serif", "Inter"],
              ["Arial, sans-serif", "Arial"],
              ["'Times New Roman', Times, serif", "Times New Roman"],
              ["Georgia, serif", "Georgia"],
              ["'Courier New', monospace", "Courier New"],
            ].map(([value, label]) => <button key={value} type="button" role="menuitem" onMouseDown={(event) => { event.preventDefault(); saveSelection(); }} onClick={() => { applyFormat("fontFamily", value); setFormatMenu(null); }}>{label}</button>)}
          </div> : null}
        </div>
        <span className="text-toolbar-divider" aria-hidden="true">
          |
        </span>
        <button
          type="button"
          className={displayedWeight === "700" || displayedWeight === "bold" ? "active" : ""}
          title="Bold"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            saveSelection();
          }}
          onClick={toggleBold}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={displayedStyle === "italic" ? "active" : ""}
          title="Italic"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            saveSelection();
          }}
          onClick={toggleItalic}
        >
          <em>I</em>
        </button>
        <label
          title="Text color"
          style={{ "--text-color": defaultColor } as CSSProperties}
          onMouseDown={(e) => {
            e.stopPropagation();
            saveSelection();
          }}
        >
          <span>A</span>
          <input
            type="color"
            value={defaultColor}
            onChange={(event) => applyFormat("color", event.target.value)}
          />
        </label>
        <span className="text-toolbar-divider" aria-hidden="true">
          |
        </span>
        <button
          type="button"
          title="Edit text"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={() => {
            data.onEditingChange?.(true);
            editorRef.current?.focus();
          }}
        >
          <Type size={16} />
        </button>
      </NodeToolbar>
      {selected && (
        <Handle className="side-handle" type="source" position={Position.Right} id="right" style={{ top: "50%" }} />
      )}
    </div>
  );
}

function ArchitectureNodeCard({ id, data, selected, width, height }: NodeProps<ArchitectureNode>) {
  const Icon = iconMap[data.icon] ?? Server;
  const animState = data._animState;
  const componentCategory = componentCategoryFor(data);
  const isServiceNode = Boolean(data.serviceLogo || data.serviceSymbol);
  const titleTextStyle = data.titleTextStyle ?? {};
  const descriptionTextStyle = data.descriptionTextStyle ?? {};
  const headerTextStyle = data.headerTextStyle ?? {};
  const showTitle = data.showTitle !== false;
  const showDescription = data.showDescription !== false;
  const serviceIconSize = Math.max(44, Math.min(180, Math.min(width ?? 190, height ?? 150) * 0.48));
  const isLemmaNode = id === "service-1786427960546" || data.label === "LemmaAI Tutoring System";
  const defaultStopsCount =
    data.shape === "header-card" || (data.shape === "service" && componentCategory === "flowchart")
      ? 8
      : isServiceNode ? 3 : 5;
  const getConnectorStops = (count?: number, sideDefault?: number): number[] => {
    const fallback = sideDefault ?? defaultStopsCount;
    const n = Math.max(1, count ?? data.connectorCount ?? fallback);
    if (!count && !data.connectorCount && isServiceNode && fallback === 3) {
      return [25, 50, 75];
    }
    return Array.from({ length: n }, (_, i) => ((i + 0.5) / n) * 100);
  };
  const topConnectorStops = getConnectorStops(data.topConnectorCount, isLemmaNode ? 12 : undefined);
  const bottomConnectorStops = getConnectorStops(data.bottomConnectorCount);
  const leftConnectorStops = getConnectorStops(data.leftConnectorCount);
  const rightConnectorStops = getConnectorStops(data.rightConnectorCount);
  const serviceTileSize = Math.min((width ?? 112) * 0.96, (height ?? 142) - 32);
  if (data.shape === "group") {
    return (
      <div className={`architecture-node shape-group ${selected ? "is-selected" : ""}`}>
        <NodeResizer minWidth={120} minHeight={80} isVisible={selected} />
        <div className="group-label">{data.label || "Group"}</div>
        {/* Handles on all sides so edges can still connect to grouped containers */}
        {([Position.Top, Position.Bottom, Position.Left, Position.Right] as Position[]).map((pos) => (
          <Handle key={pos} type="source" position={pos} style={{ opacity: 0 }} />
        ))}
      </div>
    );
  }
  if (data.shape === "legend") {
    const color = data.legendColor ?? "#0ea5c6";
    const opacity = data.legendOpacity ?? 0.12;
    const normalized = color.replace("#", "");
    const red = Number.parseInt(normalized.slice(0, 2), 16);
    const green = Number.parseInt(normalized.slice(2, 4), 16);
    const blue = Number.parseInt(normalized.slice(4, 6), 16);
    const fill = `rgba(${red}, ${green}, ${blue}, ${opacity})`;
    const rotation = data.rotation ?? 0;

    return (
      <div
        className={`architecture-node shape-legend ${selected ? "is-selected" : ""}`}
        style={
          {
            "--legend-color": color,
            "--legend-fill": fill,
            transform: rotation ? `rotate(${rotation}deg)` : undefined,
            transformOrigin: "center center",
          } as CSSProperties
        }
      >
        {data.showAreaLabel ? (
          <div className="legend-area-label">
            <i aria-hidden="true" />
            <span>
              <strong>{data.label || "Untitled legend"}</strong>
              <small>{data.legendNodeIds?.length ?? 0} components</small>
            </span>
          </div>
        ) : null}
      </div>
    );
  }

  if (data.shape === "legend-key") {
    // React Flow supplies the live resized dimensions.  Scale the legend from
    // its area, so growing either dimension gives the labels room to grow too.
    const keyWidth = width ?? 250;
    const keyHeight = height ?? 240;
    const entryCount = data.legendEntries?.length ?? 0;
    const orientation = data.legendOrientation ?? "auto";
    const isWideLegend = orientation === "horizontal" || (orientation === "auto" && keyWidth / keyHeight > 1.45);
    // Wide legend keys are a single horizontal row: each item receives an
    // equal share of the free width rather than wrapping into columns.
    const legendColumns = isWideLegend ? Math.max(1, entryCount) : 1;
    const legendScale = Math.min(
      3.5,
      Math.max(
        0.8,
        isWideLegend
          ? keyWidth / (entryCount <= 2 ? 280 : entryCount <= 4 ? 400 : 520)
          : Math.sqrt((keyWidth * keyHeight) / (250 * 240)),
      ),
    );
    const rotation = data.rotation ?? 0;
    return (
      <div
        className={`architecture-node shape-legend-key ${isWideLegend ? "is-wide" : ""} ${selected ? "is-selected" : ""}`}
        style={{
          "--legend-scale": legendScale,
          "--legend-columns": legendColumns,
          transform: rotation ? `rotate(${rotation}deg)` : undefined,
          transformOrigin: "center center",
        } as CSSProperties}
      >
        <NodeResizer
          minWidth={isWideLegend ? 240 : 190}
          minHeight={isWideLegend ? 70 : 110}
          isVisible={selected}
          autoScale={false}
          color="#0ea5c6"
          handleStyle={{ width: 10, height: 10, borderRadius: 3 }}
        />
        <div className="legend-key-head">
          <span>
            <strong>{data.label || "Legend"}</strong>
            <small>Drag to move</small>
          </span>
          <LayoutDashboard size={17} strokeWidth={2.1} aria-hidden="true" />
        </div>
        <div className="legend-key-list">
          {(data.legendEntries ?? []).map((entry) => (
            <div className="legend-key-entry" key={entry.id}>
              <i style={{ backgroundColor: entry.color }} aria-hidden="true" />
              <span>
                <strong>{entry.label}</strong>
                <small>{entry.count} component{entry.count === 1 ? "" : "s"}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.shape === "comment") {
    return (
      <>
        <div className={`comment-marker comment-marker-hit ${selected ? "is-selected" : ""}`} title={data.label || "Comment"} />
        <NodeToolbar nodeId={id} isVisible position={Position.Top} offset={-40} className="comment-marker-toolbar">
          <MessageCircle size={27} fill="currentColor" strokeWidth={2.2} aria-label="Comment" />
        </NodeToolbar>
      </>
    );
  }

  if (data.shape === "text") {
    return <TextNodeCard id={id} data={data} selected={selected} animState={animState} />;
  }

  if (data.shape === "fishbone-spine") {
    return (
      <div className={`architecture-node shape-fishbone-spine tone-${data.tone} ${selected ? "is-selected" : ""}`} style={data.legendColor ? { "--node": data.legendColor } as CSSProperties : undefined}>
        <NodeResizer minWidth={500} minHeight={32} isVisible={selected} color="#0ea5c6" handleStyle={{ width: 9, height: 9, borderRadius: 3 }} />
        <svg viewBox="0 0 1250 42" preserveAspectRatio="none" aria-label="Fishbone main spine"><defs><marker id={`fishbone-spine-arrow-${id}`} markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 9 4.5 0 9Z" /></marker></defs><path d="M4 21H1238" markerEnd={`url(#fishbone-spine-arrow-${id})`} /></svg>
        <Handle className="side-handle" type="source" position={Position.Left} id="left" />
        <Handle className="side-handle" type="source" position={Position.Right} id="right" />
      </div>
    );
  }

  if (data.shape === "fishbone-branch") {
    const lineCount = Math.max(1, Math.min(8, Math.round(data.fishboneLineCount ?? 3)));
    const labels = Array.from({ length: lineCount }, (_, index) => data.fishboneLabels?.[index] ?? `Cause ${index + 1}`);
    const lineLengths = Array.from({ length: lineCount }, (_, index) => Math.max(0, Math.min(100, data.fishboneLineLengths?.[index] ?? 100)));
    const labelSize = Math.max(8, Math.min(32, data.fishboneTextSize ?? data.fishboneLabelSizes?.[0] ?? 11));
    const branchWidth = width ?? 390;
    const branchHeight = height ?? 210;
    const isBottom = data.fishboneSide === "bottom";
    const startY = isBottom ? branchHeight - 12 : 12;
    const endY = isBottom ? 12 : branchHeight - 12;
    const boneX = 18;
    return (
      <div className={`architecture-node shape-fishbone-branch tone-${data.tone} ${selected ? "is-selected" : ""}`} style={data.legendColor ? { "--node": data.legendColor } as CSSProperties : undefined}>
        <NodeResizer minWidth={320} minHeight={130} isVisible={selected} color="#0ea5c6" handleStyle={{ width: 9, height: 9, borderRadius: 3 }} />
        <svg viewBox={`0 0 ${branchWidth} ${branchHeight}`} preserveAspectRatio="none" aria-label={`${lineCount}-line fishbone cause branch`}>
          <defs>
            <marker id={`fishbone-arrow-${id}`} markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0.5 0.5 5.5 3 0.5 5.5Z" /></marker>
            <marker id={`fishbone-circle-${id}`} markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><circle cx="4.5" cy="4.5" r="3.2" /></marker>
          </defs>
          <path className="fishbone-branch-spine" d={`M${boneX} ${startY} V${endY}`} />
          {labels.map((label, index) => {
            const fraction = (index + 1) / (lineCount + 1);
            const lineY = startY + (endY - startY) * fraction;
            const maximumEndX = branchWidth - 18;
            const endX = boneX + (maximumEndX - boneX) * lineLengths[index] / 100;
            // Keep a long cause label readable without allowing the cause line to
            // sit underneath it.  Labels always start after their endpoint marker.
            const maxCharactersPerLine = Math.max(18, Math.floor(220 / (labelSize * 0.58)));
            const words = label.trim().split(/\s+/).filter(Boolean);
            const firstLineWords: string[] = [];
            while (words.length && `${firstLineWords.join(" ")} ${words[0]}`.trim().length <= maxCharactersPerLine) {
              firstLineWords.push(words.shift()!);
            }
            const labelLines = firstLineWords.length && words.length
              ? [firstLineWords.join(" "), words.join(" ")]
              : [label];
            const labelY = lineY + (labelLines.length > 1 ? -labelSize * 0.25 : labelSize * 0.34);
            return <g key={`${index}-${label}`}>
              <path className="fishbone-cause-line" d={`M${boneX} ${lineY} H${endX}`} markerEnd={`url(#fishbone-${data.fishboneEndMarker === "circle" ? "circle" : "arrow"}-${id})`} />
              <text className="fishbone-cause-label" x={endX + 11} y={labelY} textAnchor="start" style={{ fontSize: `${labelSize}px` }}>
                {labelLines.map((line, lineIndex) => <tspan key={`${line}-${lineIndex}`} x={endX + 11} dy={lineIndex === 0 ? 0 : labelSize * 1.1}>{line}</tspan>)}
              </text>
            </g>;
          })}
        </svg>
        <Handle className="side-handle" type="source" position={Position.Left} id="category" style={{ top: startY, left: boneX }} />
        <Handle className="side-handle" type="source" position={Position.Left} id="spine" style={{ top: endY, left: boneX }} />
      </div>
    );
  }

  if (data.shape === "fishbone-circle") {
    const circleSize = Math.max(52, Math.min(76, (width ?? 150) * 0.58, (height ?? 126) * 0.72));
    const circleTextStyle = {
      fontSize: `${Math.max(8, Math.min(32, data.fishboneCircleTextSize ?? 10))}px`,
      fontWeight: data.fishboneCircleTextBold === false ? 400 : 800,
    } as CSSProperties;
    return (
      <div
        className={`architecture-node shape-fishbone-circle tone-${data.tone} ${data.fishboneCircleIconMode ? "has-icon" : ""} ${selected ? "is-selected" : ""}`}
        style={{
          ...(data.legendColor ? { "--node": data.legendColor } : {}),
          "--fishbone-circle-size": `${circleSize}px`,
          "--fishbone-circle-half": `${circleSize / 2}px`,
        } as CSSProperties}
        onDoubleClick={(event) => { event.stopPropagation(); data.onTextEditingChange?.("title"); }}
      >
        <NodeResizer minWidth={110} minHeight={96} isVisible={selected} color="#0ea5c6" handleStyle={{ width: 9, height: 9, borderRadius: 3 }} />
        <div className="fishbone-circle-disc">
          {data.fishboneCircleIconMode ? <Icon size={34} strokeWidth={1.8} aria-hidden="true" /> : <strong style={circleTextStyle}>{data.label}</strong>}
        </div>
        {data.fishboneCircleIconMode ? <strong className="fishbone-circle-label" style={circleTextStyle}>{data.label}</strong> : null}
        <Handle className="side-handle" type="source" position={Position.Top} id="top" />
        <Handle className="side-handle" type="source" position={Position.Right} id="right" />
        <Handle className="side-handle" type="source" position={Position.Bottom} id="bottom" />
        <Handle className="side-handle" type="source" position={Position.Left} id="left" />
      </div>
    );
  }

  const erdColumns = normalizeErdColumns(data.erdColumns);
  const namedErdColumns = erdColumns.filter((column) => column.name.trim());

  return (
      <div
        className={`architecture-node shape-${data.shape} tone-${data.tone} ${data.shape === "left-panel" && data.panelSide === "right" ? "left-panel-on-right" : ""} ${
          selected ? "is-selected" : ""
      } ${isServiceNode ? "service-node" : ""} ${!showTitle && !showDescription ? "no-text" : ""} ${data.fillColor || data.outlineColor || data.outlineStyle ? "has-component-style" : ""} ${animState ? `anim-${animState}` : ""}`}
      style={
        {
          "--node-title-size": `${data.titleSize || 13}px`,
          "--node-description-size": `${data.descriptionSize || 10}px`,
          "--service-icon-size": `${serviceIconSize}px`,
          "--shape-fill": `color-mix(in srgb, ${data.fillColor ?? "#ffffff"} ${data.fillOpacity ?? 100}%, transparent)`,
          "--shape-outline": data.outlineColor ?? data.legendColor ?? "var(--node)",
          "--shape-border-style": data.outlineStyle === "small-dashed" ? "dotted" : (data.outlineStyle ?? "solid"),
          "--shape-dasharray": data.outlineStyle === "dashed" ? "10 7" : data.outlineStyle === "small-dashed" ? "3 4" : "none",
          ...(data.legendColor ? {
            "--node": data.legendColor,
            "--node-soft": `color-mix(in srgb, ${data.legendColor} 11%, white)`,
            "--node-line": `color-mix(in srgb, ${data.legendColor} 45%, white)`,
          } : {}),
        } as CSSProperties
      }
      onDoubleClick={(event) => { event.stopPropagation(); data.onTextEditingChange?.("title"); }}
    >
      {data.shape !== "legend-key" && data.shape !== "legend" && data.shape !== "database" && (
        <NodeResizer
          minWidth={80}
          minHeight={40}
          isVisible={selected}
          color="#0ea5c6"
          handleStyle={{ width: 10, height: 10, borderRadius: 3 }}
        />
      )}
            {isServiceNode ? (
              data.shape === "service" ? (
                <div className="service-connector-frame" aria-hidden="true">
                  {topConnectorStops.map((pct, i) => <Handle key={`service-top-${i}`} className="side-handle" type="source" position={Position.Top} id={`top-${i}`} style={{ left: `${pct}%`, top: 0 }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Top} id="top" style={{ left: "50%", top: 0, opacity: 0, pointerEvents: "none" }} />
                  {bottomConnectorStops.map((pct, i) => <Handle key={`service-bottom-${i}`} className="side-handle" type="source" position={Position.Bottom} id={`bottom-${i}`} style={{ left: `${pct}%`, top: "100%", bottom: "auto" }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Bottom} id="bottom" style={{ left: "50%", top: "100%", bottom: "auto", opacity: 0, pointerEvents: "none" }} />
                  {leftConnectorStops.map((pct, i) => <Handle key={`service-left-${i}`} className="side-handle" type="source" position={Position.Left} id={`left-${i}`} style={{ left: 0, top: `${pct}%` }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Left} id="left" style={{ left: 0, top: "50%", opacity: 0, pointerEvents: "none" }} />
                  {rightConnectorStops.map((pct, i) => <Handle key={`service-right-${i}`} className="side-handle" type="source" position={Position.Right} id={`right-${i}`} style={{ left: "100%", top: `${pct}%`, right: "auto" }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Right} id="right" style={{ left: "100%", top: "50%", right: "auto", opacity: 0, pointerEvents: "none" }} />
                </div>
              ) : (
                <>
                  {topConnectorStops.map((pct, i) => <Handle key={`service-top-${i}`} className="side-handle" type="source" position={Position.Top} id={`top-${i}`} style={{ left: `calc(50% + ${(pct - 50) * serviceTileSize / 100}px)`, top: 0 }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Top} id="top" style={{ left: "50%", top: 0, opacity: 0, pointerEvents: "none" }} />
                  {bottomConnectorStops.map((pct, i) => <Handle key={`service-bottom-${i}`} className="side-handle" type="source" position={Position.Bottom} id={`bottom-${i}`} style={{ left: `calc(50% + ${(pct - 50) * serviceTileSize / 100}px)`, top: serviceTileSize, bottom: "auto" }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Bottom} id="bottom" style={{ left: "50%", top: serviceTileSize, bottom: "auto", opacity: 0, pointerEvents: "none" }} />
                  {leftConnectorStops.map((pct, i) => <Handle key={`service-left-${i}`} className="side-handle" type="source" position={Position.Left} id={`left-${i}`} style={{ left: `calc(50% - ${serviceTileSize / 2}px)`, top: serviceTileSize * pct / 100 }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Left} id="left" style={{ left: `calc(50% - ${serviceTileSize / 2}px)`, top: serviceTileSize * 0.5, opacity: 0, pointerEvents: "none" }} />
                  {rightConnectorStops.map((pct, i) => <Handle key={`service-right-${i}`} className="side-handle" type="source" position={Position.Right} id={`right-${i}`} style={{ left: `calc(50% + ${serviceTileSize / 2}px)`, top: serviceTileSize * pct / 100, right: "auto" }} />)}
                  <Handle className="side-handle fallback-handle" type="source" position={Position.Right} id="right" style={{ left: `calc(50% + ${serviceTileSize / 2}px)`, top: serviceTileSize * 0.5, right: "auto", opacity: 0, pointerEvents: "none" }} />
                </>
              )
            ) : data.shape === "database" ? (
              <>
                {[Position.Top, Position.Right, Position.Bottom, Position.Left].map((side) => (
                  <Handle key={side} className="side-handle fallback-handle" type="source" position={side} id={side} />
                ))}
                {namedErdColumns.map((column, index) => {
                  const top = data.erdExpanded ? 52 + index * 28 + 14 : 26;
                  return (
                    <Fragment key={column.id}>
                      <Handle className="side-handle erd-column-handle" type="source" position={Position.Left} id={`erd-left-${column.id}`} style={{ left: 0, top }} />
                      <Handle className="side-handle erd-column-handle" type="source" position={Position.Right} id={`erd-right-${column.id}`} style={{ left: "100%", right: "auto", top }} />
                    </Fragment>
                  );
                })}
              </>
            ) : data.shape === "decision"
        ? (() => {
            // Diamond corners in % (matches SVG viewBox 230×126)
            const corners = [
              [0.87, 50],   // left point
              [50, 1.59],   // top point
              [99.13, 50],  // right point
              [50, 98.41],  // bottom point
            ];
            // 4 edges: left→top, top→right, right→bottom, bottom→left
            const edgePos: Position[] = [Position.Top, Position.Right, Position.Bottom, Position.Left];
            const hs: { id: string; left: number; top: number; pos: Position }[] = [];
            for (let e = 0; e < 4; e++) {
              const [x1, y1] = corners[e];
              const [x2, y2] = corners[(e + 1) % 4];
              for (let i = 0; i < 2; i++) {
                const t = (i + 1) / 3;
                hs.push({
                  id: `diamond-side-${e}-${i}`,
                  left: x1 + t * (x2 - x1),
                  top: y1 + t * (y2 - y1),
                  pos: edgePos[e],
                });
              }
            }
            return [
              ...hs.map((h) => (
                <Handle key={h.id} className="side-handle" type="source" position={h.pos} id={h.id} style={{ left: `${h.left}%`, top: `${h.top}%`, transform: "none" }} />
              )),
              <Handle key="diamond-top" className="side-handle diamond-tip-handle" type="source" position={Position.Top} id="top" style={{ left: "50%" }} />,
              <Handle key="diamond-right" className="side-handle diamond-tip-handle" type="source" position={Position.Right} id="right" style={{ top: "50%" }} />,
              <Handle key="diamond-bottom" className="side-handle diamond-tip-handle" type="source" position={Position.Bottom} id="bottom" style={{ left: "50%" }} />,
              <Handle key="diamond-left" className="side-handle diamond-tip-handle" type="source" position={Position.Left} id="left" style={{ top: "50%" }} />,
            ];
          })()
        : (
          <>
            {topConnectorStops.map((pct, i) => (
              <Handle key={`top-${i}`} className="side-handle" type="source" position={Position.Top} id={`top-${i}`} style={{ left: `${pct}%` }} />
            ))}
            <Handle className="side-handle fallback-handle" type="source" position={Position.Top} id="top" style={{ left: "50%", opacity: 0, pointerEvents: "none" }} />
          </>
        )}
      {data.shape === "data-store" ? (
        <svg className="database-art" viewBox="0 0 260 112" preserveAspectRatio="none" aria-hidden="true">
          <path className="db-body" fill="#ffffff" d="M3 16V94c0 10 57 16 127 16s127-6 127-16V16Z" />
          <ellipse className="db-top" fill="#ffffff" cx="130" cy="16" rx="127" ry="14" />
          <path className="db-ring" fill="none" d="M3 55c0 10 57 16 127 16s127-6 127-16" />
        </svg>
      ) : null}
      {data.shape === "cloud" ? (
        <svg className="cloud-art" viewBox="0 0 290 116" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="cloudFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          <path fill="url(#cloudFill)" d="M34 100 C12 100 4 84 4 66 C4 44 16 30 34 28 C36 14 52 4 72 4 C94 4 108 16 114 28 C124 12 144 4 168 4 C198 4 218 20 226 36 C250 34 286 46 286 74 C286 96 264 100 244 100 Z" />
        </svg>
      ) : null}
      {data.shape === "decision" ? (
        <svg className="decision-art" viewBox="0 0 230 126" preserveAspectRatio="none" aria-hidden="true">
          <path d="M115 2 L228 63 L115 124 L2 63 Z" />
        </svg>
      ) : null}
      {data.shape === "hexagon" && (data.serviceLogo || data.serviceSymbol) ? (
        <svg className="service-hexagon-art" viewBox="0 0 190 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M48 2 H142 L188 75 L142 148 H48 L2 75 Z" />
        </svg>
      ) : null}
      {data.shape === "database" ? (
        <div className="erd-table-card">
          <header>
            <span className="erd-table-icon" aria-hidden="true"><Database size={16} /></span>
            <strong>{data.label}</strong>
            <button
              type="button"
              className="nodrag nopan"
              disabled={!namedErdColumns.length}
              onClick={(event) => {
                event.stopPropagation();
                data.onErdExpandedChange?.(!data.erdExpanded);
              }}
            >
              {data.erdExpanded && namedErdColumns.length ? "Hide" : "Details"}
            </button>
          </header>
          {data.erdExpanded && namedErdColumns.length ? (
            <div className="erd-column-list">
              {namedErdColumns.map((column) => <div key={column.id}>{column.name}</div>)}
            </div>
          ) : null}
        </div>
      ) : (
        <>
        {data.shape === "header-card" ? <div
          className="segmented-header node-editable-text"
          style={{ backgroundColor: data.headerColor ?? "#f59e0b" }}
          onDoubleClick={(event) => { event.stopPropagation(); data.onTextEditingChange?.("header"); }}
          title="Double-click to edit header text"
        ><span style={{ ...headerTextStyle, fontSize: `${data.headerSize || 11}px` }}>{data.headerText ?? "Header"}</span></div> : null}
        {data.shape === "side-panel" || data.shape === "left-panel" ? <div className="segmented-side segmented-side-left" style={{ backgroundColor: data.leftPanelColor ?? "#dbeafe" }} aria-hidden="true" /> : null}
        <div className="node-inner">
          {(componentCategory === "service" || componentCategory === "flowchart") && data.shape !== "decision" && !data.hideIcon ? (
            <span className="node-icon" aria-hidden="true">
              {data.serviceLogo ? <img className="node-service-logo" src={data.serviceLogo} alt="" /> : data.serviceSymbol === "mobile" ? <Smartphone size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "user" ? <UserRound size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "vector" ? <Database size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "computer" ? <Monitor size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "server" ? <Server size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "security" ? <LockKeyhole size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "cloud" ? <Cloud size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "domain" ? <Globe2 size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "auth" ? <UserRoundCheck size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "protection" ? <ShieldCheck size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "ai" ? <BrainCircuit size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "cashflow" ? <Banknote size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "business-permit" ? <FileText size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "business-owner" ? <BriefcaseBusiness size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "scoring" ? <ChartNoAxesCombined size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "levels" ? <Layers3 size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "analytics" ? <ChartPie size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "confidence-up" ? <TrendingUp size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "current-access" ? <KeyRound size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "fraud" ? <ShieldAlert size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "received-guidance" ? <MessageCircleCheck size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "process" ? <Workflow size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "financial-organization" ? <Landmark size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "business-literacy" ? <BookOpenCheck size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "business-leverage" ? <TrendingUp size={serviceIconSize} strokeWidth={2.1} /> : data.serviceSymbol === "resolve-concern" ? <CircleHelp size={serviceIconSize} strokeWidth={2.1} /> : <Icon size={17} strokeWidth={2.2} />}
            </span>
          ) : null}
          <div className="node-copy">
            {showTitle ? <strong
              className="node-editable-text"
              style={titleTextStyle}
              onDoubleClick={(event) => { event.stopPropagation(); data.onTextEditingChange?.("title"); }}
              title="Double-click to edit title style"
            >{data.label}</strong> : null}
            {showDescription && data.description ? <span
              className="node-editable-text"
              style={descriptionTextStyle}
              onDoubleClick={(event) => { event.stopPropagation(); data.onTextEditingChange?.("description"); }}
              title="Double-click to edit description style"
            >{data.description}</span> : null}
          </div>
        </div>
        {data.shape === "side-panel" ? <div className="segmented-side segmented-side-right" style={{ backgroundColor: data.rightPanelColor ?? "#dbeafe" }} aria-hidden="true" /> : null}
        </>
      )}
      {!isServiceNode && data.shape !== "decision" && data.shape !== "database" && (
        <>
          {bottomConnectorStops.map((pct, i) => (
            <Handle key={`bottom-${i}`} className="side-handle" type="source" position={Position.Bottom} id={`bottom-${i}`} style={{ left: `${pct}%` }} />
          ))}
          <Handle className="side-handle fallback-handle" type="source" position={Position.Bottom} id="bottom" style={{ left: "50%", opacity: 0, pointerEvents: "none" }} />
          {rightConnectorStops.map((pct, i) => (
            <Handle key={`right-${i}`} className="side-handle" type="source" position={Position.Right} id={`right-${i}`} style={{ top: `${pct}%` }} />
          ))}
          <Handle className="side-handle fallback-handle" type="source" position={Position.Right} id="right" style={{ top: "50%", opacity: 0, pointerEvents: "none" }} />
          {leftConnectorStops.map((pct, i) => (
            <Handle key={`left-${i}`} className="side-handle" type="source" position={Position.Left} id={`left-${i}`} style={{ top: `${pct}%` }} />
          ))}
          <Handle className="side-handle fallback-handle" type="source" position={Position.Left} id="left" style={{ top: "50%", opacity: 0, pointerEvents: "none" }} />
        </>
      )}
    </div>
  );
}

const nodeTypes = { architecture: memo(ArchitectureNodeCard) };

const defaultShapeSize = (shape: NodeShape) => {
  if (shape === "decision") return { width: 230, height: 126 };
  if (shape === "cloud") return { width: 290, height: 118 };
  if (shape === "database") return { width: 270, height: 78 };
  if (shape === "data-store") return { width: 260, height: 112 };
  if (shape === "fishbone-branch") return { width: 390, height: 210 };
  if (shape === "fishbone-circle") return { width: 150, height: 126 };
  if (shape === "fishbone-spine") return { width: 1250, height: 42 };
  if (shape === "terminal") return { width: 250, height: 62 };
  if (shape === "predefined-process") return { width: 260, height: 92 };
  if (shape === "header-card") return { width: 270, height: 130 };
  if (shape === "side-panel") return { width: 310, height: 130 };
  if (shape === "left-panel") return { width: 270, height: 130 };
  if (shape === "text") return { width: 200, height: 40 };
  return { width: 270, height: 78 };
};

const nodeSize = (node: ArchitectureNode) => {
  const fallback = defaultShapeSize(node.data.shape);
  const styleWidth = Number.parseFloat(String(node.style?.width ?? ""));
  const styleHeight = Number.parseFloat(String(node.style?.height ?? ""));
  return {
    width: node.measured?.width ?? node.width ?? (Number.isFinite(styleWidth) ? styleWidth : fallback.width),
    height: node.measured?.height ?? node.height ?? (Number.isFinite(styleHeight) ? styleHeight : fallback.height),
  };
};

const cleanOrthogonalPoints = (pts: EdgeBend[]): EdgeBend[] => {
  if (pts.length <= 2) return pts;
  const result: EdgeBend[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = result[result.length - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    if (Math.hypot(curr.x - prev.x, curr.y - prev.y) < 1) continue;
    const isCollinearX = Math.abs(prev.x - curr.x) < 1 && Math.abs(curr.x - next.x) < 1;
    const isCollinearY = Math.abs(prev.y - curr.y) < 1 && Math.abs(curr.y - next.y) < 1;
    if (isCollinearX || isCollinearY) continue;
    result.push(curr);
  }
  const last = pts[pts.length - 1];
  if (result.length > 0 && Math.hypot(result[result.length - 1].x - last.x, result[result.length - 1].y - last.y) >= 1) {
    result.push(last);
  } else if (result.length === 0) {
    result.push(last);
  }
  return result;
};

const computeDefaultOrthogonalPoints = (
  sourceX: number,
  sourceY: number,
  sourcePosition: Position,
  targetX: number,
  targetY: number,
  targetPosition: Position,
): EdgeBend[] => {
  const isHorizontalSource = sourcePosition === Position.Left || sourcePosition === Position.Right;
  const isHorizontalTarget = targetPosition === Position.Left || targetPosition === Position.Right;
  const isVerticalSource = sourcePosition === Position.Top || sourcePosition === Position.Bottom;
  const isVerticalTarget = targetPosition === Position.Top || targetPosition === Position.Bottom;

  if (Math.abs(sourceX - targetX) < 1 && (isVerticalSource || isVerticalTarget)) {
    return [{ x: sourceX, y: sourceY }, { x: targetX, y: targetY }];
  }
  if (Math.abs(sourceY - targetY) < 1 && (isHorizontalSource || isHorizontalTarget)) {
    return [{ x: sourceX, y: sourceY }, { x: targetX, y: targetY }];
  }

  if (isHorizontalSource && isHorizontalTarget) {
    const midX = (sourceX + targetX) / 2;
    return [
      { x: sourceX, y: sourceY },
      { x: midX, y: sourceY },
      { x: midX, y: targetY },
      { x: targetX, y: targetY },
    ];
  }

  if (isVerticalSource && isVerticalTarget) {
    const midY = (sourceY + targetY) / 2;
    return [
      { x: sourceX, y: sourceY },
      { x: sourceX, y: midY },
      { x: targetX, y: midY },
      { x: targetX, y: targetY },
    ];
  }

  if (isHorizontalSource && isVerticalTarget) {
    return [
      { x: sourceX, y: sourceY },
      { x: targetX, y: sourceY },
      { x: targetX, y: targetY },
    ];
  }

  if (isVerticalSource && isHorizontalTarget) {
    return [
      { x: sourceX, y: sourceY },
      { x: sourceX, y: targetY },
      { x: targetX, y: targetY },
    ];
  }

  const midX = (sourceX + targetX) / 2;
  return [
    { x: sourceX, y: sourceY },
    { x: midX, y: sourceY },
    { x: midX, y: targetY },
    { x: targetX, y: targetY },
  ];
};

const enforceOrthogonal = (pts: EdgeBend[]): EdgeBend[] => {
  if (pts.length <= 1) return pts;
  const result: EdgeBend[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = result[result.length - 1];
    const b = pts[i + 1];
    const dx = Math.abs(b.x - a.x);
    const dy = Math.abs(b.y - a.y);
    if (dx > 1 && dy > 1) {
      const prevWasHorizontal = result.length >= 2 && Math.abs(result[result.length - 2].y - a.y) < 1;
      if (prevWasHorizontal) {
        result.push({ x: a.x, y: b.y });
      } else {
        result.push({ x: b.x, y: a.y });
      }
    }
    result.push(b);
  }
  return cleanOrthogonalPoints(result);
};

const computeMovedSegmentPoints = (
  pts: EdgeBend[],
  k: number,
  isVertical: boolean,
  flowPos: EdgeBend,
  sourcePos: Position,
  targetPos: Position,
): EdgeBend[] => {
  if (pts.length < 2 || k < 0 || k >= pts.length - 1) return pts;
  const isHorizontalSource = sourcePos === Position.Left || sourcePos === Position.Right;
  const isHorizontalTarget = targetPos === Position.Left || targetPos === Position.Right;
  const A = pts[k];
  const B = pts[k + 1];

  if (isVertical) {
    const newX = flowPos.x;
    // Case 1: Single vertical segment (P0 -> P1)
    if (pts.length === 2 && k === 0) {
      const dy = pts[1].y - pts[0].y;
      const offset1 = Math.min(40, Math.max(20, Math.abs(dy) * 0.2)) * (dy >= 0 ? 1 : -1);
      const offset2 = Math.min(40, Math.max(20, Math.abs(dy) * 0.2)) * (dy >= 0 ? -1 : 1);
      const stepY1 = pts[0].y + (!isHorizontalSource ? offset1 : 0);
      const stepY2 = pts[1].y + (!isHorizontalTarget ? offset2 : 0);
      if (isHorizontalSource && isHorizontalTarget) {
        return [pts[0], { x: newX, y: pts[0].y }, { x: newX, y: pts[1].y }, pts[1]];
      }
      return [pts[0], { x: pts[0].x, y: stepY1 }, { x: newX, y: stepY1 }, { x: newX, y: stepY2 }, { x: pts[1].x, y: stepY2 }, pts[1]];
    }

    // Case 2: First segment of multi-segment edge
    if (k === 0) {
      if (!isHorizontalSource) {
        const offset = Math.min(40, Math.max(20, Math.abs(B.y - pts[0].y) * 0.3)) * (B.y >= pts[0].y ? 1 : -1);
        const stepY = pts[0].y + offset;
        return [pts[0], { x: pts[0].x, y: stepY }, { x: newX, y: stepY }, { x: newX, y: B.y }, ...pts.slice(2)];
      }
      return [pts[0], { x: newX, y: pts[0].y }, { x: newX, y: B.y }, ...pts.slice(2)];
    }

    // Case 3: Last segment of multi-segment edge
    if (k + 1 === pts.length - 1) {
      const targetPt = pts[pts.length - 1];
      if (!isHorizontalTarget) {
        const offset = Math.min(40, Math.max(20, Math.abs(targetPt.y - A.y) * 0.3)) * (targetPt.y >= A.y ? -1 : 1);
        const stepY = targetPt.y + offset;
        return [...pts.slice(0, k), { x: newX, y: A.y }, { x: newX, y: stepY }, { x: targetPt.x, y: stepY }, targetPt];
      }
      return [...pts.slice(0, k), { x: newX, y: A.y }, { x: newX, y: targetPt.y }, targetPt];
    }

    // Case 4: Internal vertical segment
    return [...pts.slice(0, k), { x: newX, y: A.y }, { x: newX, y: B.y }, ...pts.slice(k + 2)];
  } else {
    const newY = flowPos.y;
    // Case 1: Single horizontal segment (P0 -> P1)
    if (pts.length === 2 && k === 0) {
      const dx = pts[1].x - pts[0].x;
      const offset1 = Math.min(40, Math.max(20, Math.abs(dx) * 0.2)) * (dx >= 0 ? 1 : -1);
      const offset2 = Math.min(40, Math.max(20, Math.abs(dx) * 0.2)) * (dx >= 0 ? -1 : 1);
      const stepX1 = pts[0].x + (isHorizontalSource ? offset1 : 0);
      const stepX2 = pts[1].x + (isHorizontalTarget ? offset2 : 0);
      if (!isHorizontalSource && !isHorizontalTarget) {
        return [pts[0], { x: pts[0].x, y: newY }, { x: pts[1].x, y: newY }, pts[1]];
      }
      return [pts[0], { x: stepX1, y: pts[0].y }, { x: stepX1, y: newY }, { x: stepX2, y: newY }, { x: stepX2, y: pts[1].y }, pts[1]];
    }

    // Case 2: First segment of multi-segment edge
    if (k === 0) {
      if (isHorizontalSource) {
        const offset = Math.min(40, Math.max(20, Math.abs(B.x - pts[0].x) * 0.3)) * (B.x >= pts[0].x ? 1 : -1);
        const stepX = pts[0].x + offset;
        return [pts[0], { x: stepX, y: pts[0].y }, { x: stepX, y: newY }, { x: B.x, y: newY }, ...pts.slice(2)];
      }
      return [pts[0], { x: pts[0].x, y: newY }, { x: B.x, y: newY }, ...pts.slice(2)];
    }

    // Case 3: Last segment of multi-segment edge
    if (k + 1 === pts.length - 1) {
      const targetPt = pts[pts.length - 1];
      if (isHorizontalTarget) {
        const offset = Math.min(40, Math.max(20, Math.abs(targetPt.x - A.x) * 0.3)) * (targetPt.x >= A.x ? -1 : 1);
        const stepX = targetPt.x + offset;
        return [...pts.slice(0, k), { x: A.x, y: newY }, { x: stepX, y: newY }, { x: stepX, y: targetPt.y }, targetPt];
      }
      return [...pts.slice(0, k), { x: A.x, y: newY }, { x: targetPt.x, y: newY }, targetPt];
    }

    // Case 4: Internal horizontal segment
    return [...pts.slice(0, k), { x: A.x, y: newY }, { x: B.x, y: newY }, ...pts.slice(k + 2)];
  }
};

let canvasMeasureCtx: CanvasRenderingContext2D | null = null;

const measureLabelTextWidth = (text: string, fontSize: number, fontWeight?: string | number): number => {
  if (typeof document !== "undefined") {
    if (!canvasMeasureCtx) {
      const canvas = document.createElement("canvas");
      canvasMeasureCtx = canvas.getContext("2d");
    }
    if (canvasMeasureCtx) {
      const weight = fontWeight ?? "bold";
      let bodyFont = "";
      try {
        bodyFont = window.getComputedStyle(document.body).fontFamily || "";
      } catch {
        // ignore
      }
      // Never pass CSS variables like var(--font-geist-sans) to canvas.font as it silently fails in canvas 2D
      const cleanFontFamily = (bodyFont || "")
        .replace(/var\([^)]+\),?\s*/g, "")
        .trim() || 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';

      canvasMeasureCtx.font = `${weight} ${fontSize}px ${cleanFontFamily}`;
      if (!canvasMeasureCtx.font.includes(`${fontSize}px`)) {
        canvasMeasureCtx.font = `${weight} ${fontSize}px sans-serif`;
      }
      const metrics = canvasMeasureCtx.measureText(text);
      if (metrics && metrics.width > 0) {
        return Math.ceil(metrics.width);
      }
    }
  }
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if ("ijl|.,:;'! •".includes(ch)) units += 0.32;
    else if ("frt-`()[]{}".includes(ch)) units += 0.42;
    else if ("mwMW@#%&".includes(ch)) units += 0.95;
    else if (ch >= "A" && ch <= "Z") units += 0.75;
    else if (ch >= "0" && ch <= "9") units += 0.60;
    else units += 0.55;
  }
  const isBold = fontWeight === 700 || fontWeight === "bold" || fontWeight === "800" || fontWeight === "900" || !fontWeight;
  return Math.ceil(isBold ? units * fontSize * 1.15 : units * fontSize);
};

type LegSegment = {
  id: string;
  fromIndex: number;
  toIndex: number;
  from: EdgeBend;
  to: EdgeBend;
  isVertical: boolean;
  midpoint: EdgeBend;
  length: number;
  startDistance: number;
  endDistance: number;
};

const getPointAtDistanceOnPolyline = (points: EdgeBend[], targetDist: number): { point: EdgeBend; segIndex: number } => {
  let accumulated = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (accumulated + segLen >= targetDist || i === points.length - 2) {
      if (segLen === 0) return { point: { ...p1 }, segIndex: i };
      const t = Math.max(0, Math.min(1, (targetDist - accumulated) / segLen));
      return {
        point: {
          x: Math.round((p1.x + t * (p2.x - p1.x)) * 100) / 100,
          y: Math.round((p1.y + t * (p2.y - p1.y)) * 100) / 100,
        },
        segIndex: i,
      };
    }
    accumulated += segLen;
  }
  const last = points[points.length - 1];
  return { point: { ...last }, segIndex: Math.max(0, points.length - 2) };
};

const isExportSafeDomNode = (domNode: Node): boolean => {
  if (domNode instanceof Element) {
    const className = domNode.getAttribute("class") || "";
    if (
      className.includes("edge-label-measure-path") ||
      className.includes("react-flow__edge-interaction") ||
      className.includes("connector-water-pulse") ||
      className.includes("edge-bend-control") ||
      className.includes("react-flow__handle") ||
      className.includes("react-flow__edgeupdater") ||
      className.includes("react-flow__resize-control") ||
      className.includes("react-flow__resizer")
    ) {
      return false;
    }
  }
  return true;
};

function FlowingConnectorEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  label,
  labelStyle,
  labelBgStyle,
  labelBgPadding,
  labelBgBorderRadius,
  selected,
  data,
}: EdgeProps) {
  const edgeData = (data ?? {}) as {
    bend?: EdgeBend;
    joints?: EdgeBend[];
    onJointsChange?: (joints: EdgeBend[]) => void;
    labelPosition?: EdgeBend;
    onLabelPositionChange?: (position?: EdgeBend) => void;
    labelOrientation?: EdgeLabelOrientation;
    keepLabelSize?: boolean;
    onSelect?: () => void;
    _flowDuration?: number;
    lineStyle?: ConnectorLineStyle;
    sourceCardinality?: ErdCardinality;
    targetCardinality?: ErdCardinality;
    labelBackground?: boolean;
    diagramLabelBoxes?: Array<BoundingBox2D & { edgeId: string }>;
    onLabelBoxChange?: (edgeId: string, box: BoundingBox2D | null) => void;
  };
  const { screenToFlowPosition } = useReactFlow();
  const pathMeasureRef = useRef<SVGPathElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const [domWidth, setDomWidth] = useState<number | null>(null);
  const [domHeight, setDomHeight] = useState<number | null>(null);
  const validSavedJoints = (edgeData.joints ?? (edgeData.bend ? [edgeData.bend] : []))
    .filter((j) => Number.isFinite(j.x) && Number.isFinite(j.y));

  const routePoints = useMemo(() => {
    if (validSavedJoints.length > 0) {
      const source = { x: sourceX, y: sourceY };
      const target = { x: targetX, y: targetY };
      const anchoredJoints = anchorConnectorJoints(validSavedJoints, source, sourcePosition, target, targetPosition);
      const raw = [source, ...anchoredJoints, target];
      return enforceOrthogonal(raw);
    }
    return computeDefaultOrthogonalPoints(sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition);
  }, [validSavedJoints, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition]);

  const d = useMemo(() => {
    return routePoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  }, [routePoints]);

  const segments = useMemo<LegSegment[]>(() => {
    const list: LegSegment[] = [];
    let cumulative = 0;
    for (let i = 0; i < routePoints.length - 1; i++) {
      const p1 = routePoints[i];
      const p2 = routePoints[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      const startDistance = cumulative;
      cumulative += len;
      const endDistance = cumulative;
      if (len >= 6) {
        const isVertical = Math.abs(dx) <= Math.abs(dy);
        list.push({
          id: `seg-${i}`,
          fromIndex: i,
          toIndex: i + 1,
          from: p1,
          to: p2,
          isVertical,
          midpoint: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
          length: len,
          startDistance,
          endDistance,
        });
      }
    }
    return list;
  }, [routePoints]);

  const dragLeg = (event: ReactPointerEvent<SVGCircleElement>, seg: LegSegment) => {
    event.preventDefault();
    event.stopPropagation();
    if (!edgeData.onJointsChange) return;

    const initialPoints = routePoints.map((p) => ({ ...p }));
    const k = seg.fromIndex;
    const isVert = seg.isVertical;

    const move = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      moveEvent.stopPropagation();
      const flowPos = screenToFlowPosition({ x: moveEvent.clientX, y: moveEvent.clientY });
      if (!Number.isFinite(flowPos.x) || !Number.isFinite(flowPos.y)) return;

      const updated = computeMovedSegmentPoints(
        initialPoints,
        k,
        isVert,
        flowPos,
        sourcePosition,
        targetPosition,
      );
      const cleaned = cleanOrthogonalPoints(updated);
      const newJoints = cleaned.slice(1, -1);
      edgeData.onJointsChange?.(newJoints);
    };

    const stop = (upEvent: PointerEvent) => {
      upEvent.preventDefault();
      upEvent.stopPropagation();
      window.removeEventListener("pointermove", move, { capture: true });
      window.removeEventListener("pointerup", stop, { capture: true });
    };

    window.addEventListener("pointermove", move, { capture: true });
    window.addEventListener("pointerup", stop, { capture: true });
  };

  const longestSegment = useMemo(() => {
    if (segments.length === 0) return null;
    return segments.reduce((best, curr) => (curr.length > best.length ? curr : best), segments[0]);
  }, [segments]);
  const midSegment = segments[Math.floor(segments.length / 2)];
  const preferredSegment = (midSegment && midSegment.length >= 40) || !longestSegment ? midSegment : longestSegment;
  const labelDefaultPosition = preferredSegment ? preferredSegment.midpoint : { x: (sourceX + targetX) / 2, y: (sourceY + targetY) / 2 };
  const rawLabelPosition = edgeData.labelPosition ?? labelDefaultPosition;
  const labelBackgroundEnabled =
    edgeData.labelBackground !== false &&
    labelBgStyle?.fill !== "transparent" &&
    labelBgStyle?.fillOpacity !== 0;
  const labelBackgroundColor =
    typeof labelBgStyle?.fill === "string" && labelBgStyle.fill !== "transparent"
      ? labelBgStyle.fill
      : "#ffffff";
  const labelPaddingX = labelBgPadding?.[0] ?? 6;
  const labelPaddingY = labelBgPadding?.[1] ?? 4;
  const labelFontSize = typeof labelStyle?.fontSize === "number" && labelStyle.fontSize > 0 ? labelStyle.fontSize : 12;

  const dominantRouteIsVertical = Math.abs(targetY - sourceY) >= Math.abs(targetX - sourceX);

  const closestSegmentInfo = useMemo(() => {
    if (segments.length === 0) return null;
    let bestSeg = segments[0];
    let bestDist = Number.POSITIVE_INFINITY;
    let bestT = 0.5;
    for (const seg of segments) {
      const dx = seg.to.x - seg.from.x;
      const dy = seg.to.y - seg.from.y;
      const lengthSq = dx * dx + dy * dy;
      let t = lengthSq === 0 ? 0 : ((rawLabelPosition.x - seg.from.x) * dx + (rawLabelPosition.y - seg.from.y) * dy) / lengthSq;
      t = Math.max(0, Math.min(1, t));
      const projX = seg.from.x + t * dx;
      const projY = seg.from.y + t * dy;
      const dist = Math.hypot(rawLabelPosition.x - projX, rawLabelPosition.y - projY);

      const isPreferredOrientation = seg.isVertical === dominantRouteIsVertical;
      const currentIsPreferred = bestSeg.isVertical === dominantRouteIsVertical;

      if (dist < bestDist - 2) {
        bestDist = dist;
        bestSeg = seg;
        bestT = t;
      } else if (Math.abs(dist - bestDist) <= 2) {
        if (isPreferredOrientation && !currentIsPreferred) {
          bestDist = dist;
          bestSeg = seg;
          bestT = t;
        }
      }
    }
    return { segment: bestSeg, distance: bestDist, t: bestT };
  }, [segments, rawLabelPosition.x, rawLabelPosition.y, dominantRouteIsVertical]);

  const closestSegment = closestSegmentInfo?.segment ?? preferredSegment ?? null;

  const isSegmentVertical = closestSegment
    ? (closestSegment.length >= 25 ? closestSegment.isVertical : dominantRouteIsVertical)
    : dominantRouteIsVertical;

  const isSegmentFlowingDown = closestSegment
    ? closestSegment.to.y > closestSegment.from.y
    : targetY >= sourceY;

  const labelOrientation: EdgeLabelOrientation = edgeData.labelOrientation ?? "auto";

  const { isLabelVertical, rotationAngle } = useMemo(() => {
    if (labelOrientation === "horizontal") {
      return { isLabelVertical: false, rotationAngle: 0 };
    }
    if (labelOrientation === "vertical-up") {
      return { isLabelVertical: true, rotationAngle: -90 };
    }
    if (labelOrientation === "vertical-down") {
      return { isLabelVertical: true, rotationAngle: 90 };
    }
    if (labelOrientation === "vertical") {
      return { isLabelVertical: true, rotationAngle: isSegmentFlowingDown ? 90 : -90 };
    }
    // "auto": align with line direction
    if (isSegmentVertical) {
      return { isLabelVertical: true, rotationAngle: isSegmentFlowingDown ? 90 : -90 };
    }
    return { isLabelVertical: false, rotationAngle: 0 };
  }, [labelOrientation, isSegmentVertical, isSegmentFlowingDown]);

  const targetSeg = closestSegment ?? preferredSegment;
  const hasMarker = Boolean(markerEnd || (edgeData.targetCardinality && edgeData.targetCardinality !== "default"));
  const isVerticalConnection = Math.abs(targetY - sourceY) >= Math.abs(targetX - sourceX);

  const { effectiveFontSize, measuredTextWidth } = useMemo(() => {
    if (!label) return { effectiveFontSize: labelFontSize, measuredTextWidth: 0 };
    const rawWidth = measureLabelTextWidth(String(label), labelFontSize, labelStyle?.fontWeight);

    const minBound = isVerticalConnection ? Math.min(sourceY, targetY) : Math.min(sourceX, targetX);
    const maxBound = isVerticalConnection ? Math.max(sourceY, targetY) : Math.max(sourceX, targetX);
    const totalSpan = maxBound - minBound;
    const startClr = 16;
    const endClr = hasMarker ? 24 : 16;
    const margin = 12;
    const availableSpan = totalSpan - startClr - endClr - margin;

    let effSize = labelFontSize;
    if (!edgeData.keepLabelSize && availableSpan >= 40 && rawWidth > availableSpan) {
      effSize = Math.max(8, Math.min(labelFontSize, Math.floor(labelFontSize * (availableSpan / rawWidth))));
    }
    const scaledWidth = effSize === labelFontSize ? rawWidth : measureLabelTextWidth(String(label), effSize, labelStyle?.fontWeight);
    return { effectiveFontSize: effSize, measuredTextWidth: scaledWidth };
  }, [label, labelFontSize, labelStyle?.fontWeight, isVerticalConnection, sourceX, sourceY, targetX, targetY, hasMarker, edgeData.keepLabelSize]);

  const labelPosition = useMemo(() => {
    // A dragged label is already projected onto the connector. Keep that
    // position instead of clamping it back to a segment midpoint or endpoint.
    if (!label || edgeData.labelPosition) return rawLabelPosition;

    const pad = labelBackgroundEnabled ? labelPaddingX : 6;
    const alongMargin = 14;
    const halfExtent = ((domWidth ?? measuredTextWidth) / 2) + pad + alongMargin;

    if (isVerticalConnection) {
      const minY = targetSeg ? Math.min(targetSeg.from.y, targetSeg.to.y) : Math.min(sourceY, targetY);
      const maxY = targetSeg ? Math.max(targetSeg.from.y, targetSeg.to.y) : Math.max(sourceY, targetY);
      const startClr = 18;
      const endClr = hasMarker ? 28 : 18;
      const totalSpan = maxY - minY;

      let clampedY = rawLabelPosition.y;
      if (totalSpan >= startClr + endClr + halfExtent * 2) {
        clampedY = Math.max(minY + startClr + halfExtent, Math.min(maxY - endClr - halfExtent, rawLabelPosition.y));
      } else {
        clampedY = (minY + maxY) / 2;
      }
      const segX = targetSeg ? targetSeg.midpoint.x : rawLabelPosition.x;
      return { x: segX, y: clampedY };
    } else {
      const minX = targetSeg ? Math.min(targetSeg.from.x, targetSeg.to.x) : Math.min(sourceX, targetX);
      const maxX = targetSeg ? Math.max(targetSeg.from.x, targetSeg.to.x) : Math.max(sourceX, targetX);
      const startClr = 18;
      const endClr = hasMarker ? 28 : 18;
      const totalSpan = maxX - minX;

      let clampedX = rawLabelPosition.x;
      if (totalSpan >= startClr + endClr + halfExtent * 2) {
        clampedX = Math.max(minX + startClr + halfExtent, Math.min(maxX - endClr - halfExtent, rawLabelPosition.x));
      } else {
        clampedX = (minX + maxX) / 2;
      }
      const segY = targetSeg ? targetSeg.midpoint.y : rawLabelPosition.y;
      return { x: clampedX, y: segY };
    }
  }, [label, edgeData.labelPosition, rawLabelPosition, isVerticalConnection, sourceX, sourceY, targetX, targetY, hasMarker, labelBackgroundEnabled, labelPaddingX, domWidth, measuredTextWidth, targetSeg]);

  useLayoutEffect(() => {
    const el = labelRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.offsetWidth || el.clientWidth;
      const h = el.offsetHeight || el.clientHeight;
      if (w > 0) {
        setDomWidth((prev) => (prev !== w ? w : prev));
      }
      if (h > 0) {
        setDomHeight((prev) => (prev !== h ? h : prev));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [label, effectiveFontSize, labelStyle?.fontWeight, labelBackgroundEnabled, labelPaddingX, labelPaddingY]);

  const edgeStrokeWidth =
    typeof style?.strokeWidth === "number"
      ? style.strokeWidth
      : typeof style?.strokeWidth === "string"
        ? Number.parseFloat(style.strokeWidth) || 1.7
        : 1.7;

  const ownBox = useMemo<BoundingBox2D | null>(() => {
    if (!label) return null;
    const w = domWidth ?? measuredTextWidth + (labelBackgroundEnabled ? labelPaddingX * 2 : 6);
    const h = domHeight ?? effectiveFontSize * 1.2 + (labelBackgroundEnabled ? labelPaddingY * 2 : 2);
    return getLabelClipBox(labelPosition, w, h, isLabelVertical);
  }, [label, labelBackgroundEnabled, labelPaddingX, labelPaddingY, domWidth, measuredTextWidth, domHeight, effectiveFontSize, isLabelVertical, labelPosition.x, labelPosition.y]);

  useLayoutEffect(() => {
    edgeData.onLabelBoxChange?.(id, ownBox);
  }, [id, ownBox, edgeData.onLabelBoxChange]);

  useEffect(() => () => {
    edgeData.onLabelBoxChange?.(id, null);
  }, [id, edgeData.onLabelBoxChange]);

  const boxesToClip = useMemo(() => {
    const list: BoundingBox2D[] = [];
    if (ownBox) list.push(ownBox);
    const otherBoxes = (edgeData.diagramLabelBoxes ?? []).filter((b) => b.edgeId !== id);
    let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity;
    for (const p of routePoints) {
      if (p.x < rMinX) rMinX = p.x;
      if (p.x > rMaxX) rMaxX = p.x;
      if (p.y < rMinY) rMinY = p.y;
      if (p.y > rMaxY) rMaxY = p.y;
    }
    for (const b of otherBoxes) {
      if (b.maxX >= rMinX - 10 && b.minX <= rMaxX + 10 && b.maxY >= rMinY - 10 && b.minY <= rMaxY + 10) {
        list.push(b);
      }
    }
    return list;
  }, [ownBox, edgeData.diagramLabelBoxes, id, routePoints]);

  const visibleD = useMemo(() => {
    const hasMarker = Boolean(markerEnd || (edgeData.targetCardinality && edgeData.targetCardinality !== "default"));
    return computeGappedPolyline(routePoints, boxesToClip, hasMarker, 14);
  }, [routePoints, boxesToClip, markerEnd, edgeData.targetCardinality]);

  const renderCardinalityMarker = (
    key: string,
    x: number,
    y: number,
    position: Position,
    cardinality: ErdCardinality,
  ) => {
    const rotation = position === Position.Left ? 180 : position === Position.Top ? -90 : position === Position.Bottom ? 90 : 0;
    const hasCircle = cardinality === "zero-or-one" || cardinality === "zero-or-many";
    const hasBar = cardinality === "one" || cardinality === "zero-or-one" || cardinality === "one-or-many";
    const hasCrowFoot = cardinality === "many" || cardinality === "one-or-many" || cardinality === "zero-or-many";
    // Local x=0 is the table edge and positive x points out along the
    // relationship. Keep the fork arms nearest the table so the crow's foot
    // always opens toward its entity after the group is rotated for each side.
    const barX = hasCrowFoot ? 24 : 8;
    const circleX = hasCrowFoot ? 24 : 19;
    const crowVertexX = 17;
    const crowArmX = 6;
    return (
      <g
        key={key}
        className="erd-cardinality-marker"
        transform={`translate(${x} ${y}) rotate(${rotation})`}
        style={{
          stroke: typeof style?.stroke === "string" && style.stroke !== "#64748b" ? style.stroke : "#000000",
          strokeWidth: edgeStrokeWidth,
        }}
        aria-hidden="true"
      >
        {hasCircle ? <circle cx={circleX} cy="0" r="5.5" /> : null}
        {hasBar ? <line x1={barX} y1="-7" x2={barX} y2="7" /> : null}
        {hasCrowFoot ? (
          <>
            <line x1={crowVertexX} y1="0" x2={crowArmX} y2="-8" />
            <line x1={crowVertexX} y1="0" x2={crowArmX} y2="8" />
          </>
        ) : null}
      </g>
    );
  };
  const dragLabel = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!edgeData.onLabelPositionChange) return;
    const startPointer = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const grabOffset = { x: startPointer.x - labelPosition.x, y: startPointer.y - labelPosition.y };
    const move = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      const pointer = screenToFlowPosition({ x: moveEvent.clientX, y: moveEvent.clientY });
      const flowPoint = { x: pointer.x - grabOffset.x, y: pointer.y - grabOffset.y };
      if (!Number.isFinite(flowPoint.x) || !Number.isFinite(flowPoint.y)) return;
      let closest = labelPosition;
      let bestDistance = Number.POSITIVE_INFINITY;
      // Project directly onto each straight leg so movement stays continuous
      // even on short legs and long connectors, without sampled path positions.
      for (let index = 0; index < routePoints.length - 1; index += 1) {
        const from = routePoints[index];
        const to = routePoints[index + 1];
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const lengthSquared = dx * dx + dy * dy;
        const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1,
          ((flowPoint.x - from.x) * dx + (flowPoint.y - from.y) * dy) / lengthSquared,
        ));
        const point = { x: from.x + t * dx, y: from.y + t * dy };
        const distance = Math.hypot(point.x - flowPoint.x, point.y - flowPoint.y);
        if (distance < bestDistance) {
          bestDistance = distance;
          closest = point;
        }
      }
      edgeData.onLabelPositionChange?.({ x: closest.x, y: closest.y });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop, { once: true });
    window.addEventListener("pointercancel", stop, { once: true });
  };
  return (
    <>
      <path
        d={visibleD}
        fill="none"
        stroke="none"
        strokeOpacity={0}
        strokeWidth={Math.max(16, edgeStrokeWidth + 12)}
        className="react-flow__edge-interaction"
        style={{ fill: "none", stroke: "transparent", pointerEvents: "stroke" }}
      />
      <path
        id={id}
        className="react-flow__edge-path edge-visible-path"
        d={visibleD}
        fill="none"
        markerEnd={markerEnd}
        style={{
          ...style,
          fill: "none",
          stroke: typeof style?.stroke === "string" && style.stroke !== "#64748b" ? style.stroke : "#000000",
          strokeWidth: edgeStrokeWidth,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        }}
      />
      <path
        ref={pathMeasureRef}
        d={d}
        className="edge-label-measure-path"
        aria-hidden="true"
        fill="none"
        stroke="none"
        style={{ fill: "none", stroke: "none", opacity: 0, pointerEvents: "none" }}
      />
      {edgeData.sourceCardinality && edgeData.sourceCardinality !== "default"
        ? renderCardinalityMarker("source-cardinality", sourceX, sourceY, sourcePosition, edgeData.sourceCardinality)
        : null}
      {edgeData.targetCardinality && edgeData.targetCardinality !== "default"
        ? renderCardinalityMarker("target-cardinality", targetX, targetY, targetPosition, edgeData.targetCardinality)
        : null}
      {label ? (
        <EdgeLabelRenderer>
          <div
            className="edge-label-portal nodrag nopan"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: `translate(-50%, -50%) translate(${labelPosition.x}px, ${labelPosition.y}px)`,
              pointerEvents: "none",
            }}
          >
            <div
              ref={labelRef}
              className={`edge-label-draggable nodrag nopan ${isLabelVertical ? "is-vertical" : ""} ${selected ? "is-selected" : ""}`}
              onPointerDown={(event) => {
                edgeData.onSelect?.();
                dragLabel(event);
              }}
              onClick={(event) => {
                event.stopPropagation();
                edgeData.onSelect?.();
              }}
              onDoubleClick={(event) => { event.stopPropagation(); edgeData.onLabelPositionChange?.(); }}
              title="Drag to reposition · Double-click to reset"
              style={{
                color: typeof labelStyle?.fill === "string" && labelStyle.fill !== "#334155" ? labelStyle.fill : "#000000",
                fontSize: `${effectiveFontSize}px`,
                fontWeight: labelStyle?.fontWeight,
                background: labelBackgroundEnabled ? labelBackgroundColor : "var(--edge-label-bg, transparent)",
                opacity: 1,
                borderRadius: labelBackgroundEnabled ? (labelBgBorderRadius ?? 4) : 2,
                padding: labelBackgroundEnabled ? `${labelPaddingY}px ${labelPaddingX}px` : "1px 3px",
                boxShadow: "none",
                transform: rotationAngle !== 0 ? `rotate(${rotationAngle}deg)` : undefined,
                transformOrigin: "center center",
              }}
            >
              {label}
            </div>
          </div>
        </EdgeLabelRenderer>
      ) : null}
      {edgeData._flowDuration ? (
        <path
          d={visibleD}
          className="connector-water-pulse"
          style={{ animationDuration: `${edgeData._flowDuration}ms` }}
          aria-hidden="true"
        />
      ) : null}
      {edgeData.lineStyle === "flow-dot" ? (
        <circle className="connector-flow-dot" r={Math.max(3.5, edgeStrokeWidth * 1.35)} aria-hidden="true">
          <animateMotion key={d} dur="2.35s" repeatCount="indefinite" path={d} />
        </circle>
      ) : null}
      {selected
        ? segments.map((seg, idx) => (
            <circle
              key={`${id}-leg-${idx}`}
              className="edge-bend-control"
              cx={seg.midpoint.x}
              cy={seg.midpoint.y}
              r={7}
              style={{ cursor: seg.isVertical ? "ew-resize" : "ns-resize" }}
              onPointerDown={(event) => dragLeg(event, seg)}
              onContextMenu={(event) => {
                event.preventDefault();
                edgeData.onJointsChange?.([]);
              }}
            />
          ))
        : null}
    </>
  );
}

const edgeTypes = { flowing: FlowingConnectorEdge };

const n = (
  id: string,
  x: number,
  y: number,
  label: string,
  description: string,
  shape: NodeShape,
  icon: NodeIcon,
  tone: NodeTone,
  serviceLogo?: string,
  serviceSymbol?: ArchitectureNodeData["serviceSymbol"],
  componentCategory?: ComponentCategory,
): ArchitectureNode => ({
  id,
  type: "architecture",
  position: { x, y },
  data: { label, description, shape, icon, tone, serviceLogo, serviceSymbol, componentCategory },
});

const commentNode = (comment: DiagramComment): ArchitectureNode => ({
  id: `comment-marker-${comment.id}`,
  type: "architecture",
  position: comment.position,
  data: { label: comment.text, description: "", shape: "comment", icon: "input", tone: "violet", commentId: comment.id },
  style: { width: 34, height: 34, zIndex: 20 },
});

const getLegendFrame = (allNodes: ArchitectureNode[], nodeIds: string[]) => {
  const members = allNodes.filter(
    (node) =>
      node.data.shape !== "legend" &&
      node.data.shape !== "legend-key" &&
      node.data.shape !== "comment" &&
      nodeIds.includes(node.id),
  );
  if (!members.length) return null;

  const bounds = getNodesBounds(members);
  const horizontalPadding = 72;
  const topPadding = 88;
  const bottomPadding = 62;
  return {
    position: {
      x: bounds.x - horizontalPadding,
      y: bounds.y - topPadding,
    },
    width: Math.max(360, bounds.width + horizontalPadding * 2),
    height: Math.max(230, bounds.height + topPadding + bottomPadding),
  };
};

const synchronizeLegendKey = (allNodes: ArchitectureNode[]): ArchitectureNode[] => {
  const legends = allNodes.filter((node) => node.data.shape === "legend");
  const existingKey = allNodes.find((node) => node.data.shape === "legend-key");
  const withoutKey = allNodes.filter((node) => node.data.shape !== "legend-key");

  if (!legends.length) return withoutKey;

  const entries: LegendKeyEntry[] = legends.map((legend) => ({
    id: legend.id,
    label: legend.data.label || "Untitled legend",
    color: legend.data.legendColor ?? "#0ea5c6",
    count: legend.data.legendNodeIds?.length ?? 0,
  }));
  const width = 250;
  const height = 67 + entries.length * 43;

  if (existingKey) {
    return [
      ...withoutKey,
      {
        ...existingKey,
        data: { ...existingKey.data, legendEntries: entries },
        style: { ...existingKey.style, zIndex: 5 },
        deletable: false,
      },
    ];
  }

  const right = Math.max(
    ...legends.map((legend) => legend.position.x + Number(legend.style?.width ?? 420)),
  );
  const top = Math.min(...legends.map((legend) => legend.position.y));
  return [
    ...withoutKey,
    {
      id: `legend-key-${Date.now()}`,
      type: "architecture",
      position: { x: right + 70, y: top },
      data: {
        label: "Legend",
        description: "",
        shape: "legend-key",
        icon: "dashboard",
        tone: "slate",
        legendEntries: entries,
      },
      style: { width, height, zIndex: 5, "--legend-scale": 1 } as CSSProperties,
      deletable: false,
    },
  ];
};

const starterNodes: ArchitectureNode[] = [
  n("start", 910, 10, "Start", "Student opens CollieAI", "terminal", "play", "emerald"),
  n("app", 875, 135, "Parent / Teacher App", "React · Expo · Next.js candidate", "service", "app", "cyan"),
  n("input", 850, 285, "Multimodal Input", "Text · selected object · voice · image", "service", "input", "violet"),
  n("media", 900, 440, "Media included?", "Route uploads before the request", "decision", "decision", "amber"),
  n("storage", 1260, 430, "Object Storage", "Supabase Storage · S3 candidate", "cloud", "storage", "violet"),
  n("api", 870, 610, "Backend API", "Auth · validation · rate limits · roles", "service", "server", "cyan"),
  n("session", 870, 755, "Tutoring Session Service", "Creates sessions and session states", "service", "session", "cyan"),
  n("classifier", 870, 900, "Response Classifier", "Understands answer, help, or off-topic intent", "service", "brain", "violet"),
  n("response", 900, 1050, "Student response type?", "Submitted answer or help request", "decision", "decision", "amber"),
  n("answer-check", 410, 1220, "Answer correct?", "Evaluate submitted answer", "decision", "decision", "amber"),
  n("correct", 120, 1400, "Record Correct Attempt", "Store successful learning event", "service", "check", "emerald"),
  n("wrong", 470, 1400, "Record Wrong Attempt", "Store retry and error context", "service", "input", "rose"),
  n("help-check", 1360, 1220, "Help request valid?", "Confused, help, or off-topic", "decision", "decision", "amber"),
  n("help", 1210, 1400, "Record Help Event", "Capture confused or help request", "service", "input", "violet"),
  n("redirect", 1530, 1400, "Redirect Student", "Return to the current lesson", "service", "route", "slate"),
  n("router", 850, 1570, "Event Router", "Separates answer attempts from help events", "service", "route", "cyan"),
  n("events-db", 850, 1740, "Learning Event Database", "Postgres · attempts · help · breakdowns", "database", "database", "cyan"),
  n("n8n", 210, 1930, "n8n Orchestrator", "Jobs · retries · background automation", "service", "workflow", "slate"),
  n("feature", 210, 2080, "Feature Aggregation Worker", "Builds student_skill_features", "service", "worker", "slate"),
  n("ml", 210, 2230, "ML Prediction Worker", "Risk · mastery · recommendations", "service", "brain", "violet"),
  n("intervention", 240, 2380, "Intervention required?", "Apply prediction threshold", "decision", "decision", "amber"),
  n("plan", 40, 2550, "Create Intervention Plan", "Lesson · hint · review data · mastery target", "service", "sparkles", "rose"),
  n("alert", 40, 2710, "Parent / Teacher Alert", "Dashboard · email · push notification", "cloud", "alert", "rose"),
  n("prediction-db", 480, 2550, "Prediction Tables", "Recommendations stored in Postgres", "database", "database", "slate"),
  n("dashboard", 480, 2710, "Dashboard Views", "Progress · mastery · risks · recommendations", "service", "dashboard", "emerald"),
  n("engine", 1360, 1930, "Adaptive Learning Engine", "Counter → object reframe → visual hint", "service", "sparkles", "violet"),
  n("adaptive-feature", 1360, 2080, "Feature Aggregation Worker", "Loads current student context", "service", "worker", "slate"),
  n("tutor", 1360, 2230, "AI Tutor / LLM Service", "Generates child-friendly prompts", "service", "bot", "violet"),
  n("memory", 1090, 2410, "Vector / Memory Store", "pgvector · knowledge chunks · prompt memory", "database", "memory", "slate"),
  n("adaptive-ui", 1510, 2410, "Adaptive UI Response", "Hint · counter · reframe · guided feedback", "cloud", "sparkles", "cyan"),
  n("continue", 1600, 2580, "Continue practicing?", "Loop or finish the lesson", "decision", "decision", "amber"),
  n("end", 1600, 2750, "End", "Session complete", "terminal", "check", "emerald"),
];

const edge = (
  id: string,
  source: string,
  target: string,
  label?: string,
  dashed = false,
  sourceHandle?: string,
  targetHandle?: string,
): Edge => ({
  id,
  source,
  target,
  label,
  sourceHandle: sourceHandle ?? "bottom-0",
  targetHandle: targetHandle ?? "top-0",
  type: "flowing",
  animated: dashed,
  markerEnd: { type: MarkerType.ArrowClosed, color: "#000000" },
  style: { stroke: "#000000", strokeWidth: 1.7, strokeDasharray: dashed ? "6 5" : undefined },
  labelStyle: { fill: "#000000", fontWeight: 700, fontSize: 12 },
  labelBgStyle: { fill: "#ffffff", fillOpacity: 1, stroke: "#ffffff", strokeWidth: 4 },
  labelBgPadding: [6, 4],
  labelBgBorderRadius: 5,
});

const normalizeEdgeStyles = (edgesToNormalize: Edge[]): Edge[] =>
  edgesToNormalize.map((edgeItem) => {
    const isOldSlate = edgeItem.style?.stroke === "#64748b" || !edgeItem.style?.stroke;
    const stroke = isOldSlate ? "#000000" : edgeItem.style.stroke;
    const isOldMarkerSlate =
      edgeItem.markerEnd && typeof edgeItem.markerEnd === "object" && (edgeItem.markerEnd.color === "#64748b" || !edgeItem.markerEnd.color);
    const markerColor = isOldMarkerSlate
      ? "#000000"
      : (typeof edgeItem.markerEnd === "object" ? edgeItem.markerEnd.color : stroke);

    return {
      ...edgeItem,
      style: {
        ...edgeItem.style,
        stroke,
      },
      markerEnd:
        edgeItem.markerEnd && typeof edgeItem.markerEnd === "object"
          ? { ...edgeItem.markerEnd, color: markerColor }
          : edgeItem.markerEnd ?? { type: MarkerType.ArrowClosed, color: stroke },
    };
  });

const starterEdges: Edge[] = [
  edge("e1", "start", "app"),
  edge("e2", "app", "input"),
  edge("e3", "input", "media"),
  edge("e4", "media", "storage", "Yes", false, "de1-2", "left-0"),
  edge("e5", "media", "api", "No", false, "de2-2"),
  edge("e6", "storage", "api", "File reference", false, undefined, "left-0"),
  edge("e7", "api", "session"),
  edge("e8", "session", "classifier"),
  edge("e9", "classifier", "response", undefined, false, undefined, "de0-2"),
  edge("e10", "response", "answer-check", "Submitted answer", false, "de3-2", "de3-2"),
  edge("e11", "response", "help-check", "Help or other input", false, "de1-2", "de3-2"),
  edge("e12", "answer-check", "correct", "Yes", false, "de3-2", "left-0"),
  edge("e13", "answer-check", "wrong", "No", false, "de2-2"),
  edge("e14", "help-check", "help", "Yes", false, "de3-2", "left-0"),
  edge("e15", "help-check", "redirect", "Off-topic", false, "de1-2", "left-0"),
  edge("e16", "correct", "router"),
  edge("e17", "wrong", "router"),
  edge("e18", "help", "router"),
  edge("e19", "redirect", "router"),
  edge("e20", "router", "events-db"),
  edge("e21", "events-db", "n8n", "Analytics path", false, undefined, "left-0"),
  edge("e22", "n8n", "feature"),
  edge("e23", "feature", "ml"),
  edge("e24", "ml", "intervention", undefined, false, undefined, "de0-2"),
  edge("e25", "intervention", "plan", "Yes", false, "de3-2", "left-0"),
  edge("e26", "plan", "alert"),
  edge("e27", "intervention", "prediction-db", "No", false, "de1-2", "left-0"),
  edge("e28", "prediction-db", "dashboard"),
  edge("e29", "events-db", "engine", "Tutoring path", false, "right-0", "left-0"),
  edge("e30", "engine", "adaptive-feature"),
  edge("e31", "adaptive-feature", "tutor"),
  edge("e32", "tutor", "memory", "Retrieve context", false, undefined, "right-0"),
  edge("e33", "tutor", "adaptive-ui"),
  edge("e34", "adaptive-ui", "continue", undefined, false, undefined, "de0-2"),
  edge("e35", "continue", "end", "No", false, "de2-2"),
  edge("e36", "continue", "input", "Yes · next turn", true, "de0-2", "right-0"),
];

type CollieNodeCenter = [x: number, y: number];
type ColliePortSide = "top" | "right" | "bottom" | "left";
type ColliePort = ColliePortSide | `${ColliePortSide}-${number}`;
type CollieLandscapeRoute = [source: ColliePort, target: ColliePort, joints?: CollieNodeCenter[], label?: CollieNodeCenter];

// Close up the columns for a paper-shaped landscape while keeping text at its full size.
const collieLandscapeX = (x: number) => x * 0.70;

// Centers leave room for connector labels between cards and for the return
// path outside the four sections.
const collieLandscapeSections: {
  id: string;
  label: string;
  color: string;
  frame: [number, number, number, number];
  centers: Record<string, CollieNodeCenter>;
}[] = [
  {
    id: "interface", label: "User Interface", color: "#91aab2",
    frame: [40, 70, 264, 746],
    centers: {
      start: [172, 175], app: [172, 300], input: [172, 425], media: [172, 560], storage: [172, 735],
    },
  },
  {
    id: "application", label: "Application Services", color: "#0ea5c6",
    frame: [368, 70, 942, 914],
    centers: {
      api: [500, 175], session: [800, 175], classifier: [1100, 175], response: [800, 350],
      "answer-check": [570, 515], "help-check": [1050, 515],
      correct: [487, 704], wrong: [720, 704], help: [952, 704], redirect: [1185, 704],
      router: [800, 915], "events-db": [1145, 915],
    },
  },
  {
    id: "analytics", label: "Automation and Machine Learning", color: "#a270bd",
    frame: [1375, 70, 1005, 554],
    centers: {
      n8n: [1515, 175], feature: [1785, 175], ml: [2055, 175], intervention: [2055, 330],
      plan: [1785, 465], alert: [1515, 465], "prediction-db": [2240, 465], dashboard: [2240, 564],
    },
  },
  {
    id: "adaptive", label: "Adaptive AI Services", color: "#d46cc7",
    frame: [1375, 652, 1005, 540],
    centers: {
      engine: [1515, 755], "adaptive-feature": [1785, 755], tutor: [2055, 755],
      memory: [1785, 940], "adaptive-ui": [2055, 940], continue: [1930, 1110], end: [2270, 1110],
    },
  },
];

const collieLandscapeCenters = new Map<string, CollieNodeCenter>(
  collieLandscapeSections.flatMap(({ centers }) => Object.entries<CollieNodeCenter>(centers)),
);

const collieLandscapeRoutes: Record<string, CollieLandscapeRoute> = {
  "start:app": ["bottom", "top"],
  "app:input": ["bottom", "top"],
  "input:media": ["bottom", "top"],
  "media:storage": ["bottom", "top", undefined, [172, 640]],
  "media:api": ["right", "left", [[323, 560], [323, 175]], [323, 505]],
  "storage:api": ["right", "bottom", [[347, 735], [347, 235], [500, 235]], [440, 235]],
  "api:session": ["right", "left"],
  "session:classifier": ["right", "left"],
  "classifier:response": ["bottom", "right"],
  "response:answer-check": ["left", "top", undefined, [570, 397]],
  "response:help-check": ["bottom", "top", [[800, 432], [1050, 432]], [928, 432]],
  "answer-check:correct": ["bottom", "top", [[570, 619], [487, 619]], [525, 619]],
  "answer-check:wrong": ["right", "top", undefined, [720, 573]],
  "help-check:help": ["bottom", "top", [[1050, 619], [952, 619]], [1000, 619]],
  "help-check:redirect": ["right", "top", undefined, [1185, 573]],
  "correct:router": ["bottom", "top-0", [[487, 847], [720, 847]]],
  "wrong:router": ["bottom", "top-1", [[720, 808], [773, 808]]],
  "help:router": ["bottom", "top-2", [[952, 808], [827, 808]]],
  "redirect:router": ["bottom", "top-3", [[1185, 847], [880, 847]]],
  "router:events-db": ["right", "left"],
  "events-db:n8n": ["right", "left", [[1332, 915], [1332, 175]], [1332, 281]],
  "events-db:engine": ["right", "left", [[1352, 915], [1352, 755]], [1352, 813]],
  "n8n:feature": ["right", "left"],
  "feature:ml": ["right", "left"],
  "ml:intervention": ["bottom", "top"],
  "ml:prediction-db": ["right", "top"],
  "intervention:plan": ["left", "top", undefined, [1880, 330]],
  "plan:alert": ["left", "right"],
  "intervention:prediction-db": ["right", "left", [[2190, 330], [2190, 400], [2098, 400], [2098, 465]], [2150, 400]],
  "prediction-db:dashboard": ["bottom", "top"],
  "engine:adaptive-feature": ["right", "left"],
  "adaptive-feature:tutor": ["right", "left"],
  "tutor:memory": ["bottom", "top", [[2055, 826], [1785, 826]], [1920, 826]],
  "tutor:adaptive-ui": ["right", "right", [[2223, 755], [2223, 940]]],
  "memory:adaptive-ui": ["right", "left"],
  "adaptive-ui:continue": ["bottom", "top"],
  "continue:end": ["right", "left"],
  "continue:input": ["bottom", "left", [[1930, 1231], [14, 1231], [14, 425]], [1080, 1231]],
};

const collieLandscapeSizes: Partial<Record<NodeShape, [number, number]>> = {
  decision: [166, 134], cloud: [164, 128], terminal: [138, 68], database: [169, 65], "data-store": [154, 98],
};

function layoutCollieArchitecture(nodes: ArchitectureNode[], edges: Edge[]): { nodes: ArchitectureNode[]; edges: Edge[] } {
  const layoutId = (node: ArchitectureNode) =>
    node.data.label.trim() === "Learning Event Database" ? "events-db" : node.id;
  const ids = new Map(nodes.filter((node) => !node.parentId).map((node) => [node.id, layoutId(node)]));
  const positioned = nodes.map((node) => {
    const id = ids.get(node.id) ?? "";
    const center = collieLandscapeCenters.get(id);
    if (!center) return node;
    const [width, compactHeight] = collieLandscapeSizes[node.data.shape] ?? [148, 92];
    const height = node.data.erdExpanded ? Math.max(compactHeight, nodeSize(node).height) : compactHeight;
    return {
      ...node,
      position: { x: collieLandscapeX(center[0]) - width / 2, y: center[1] - height / 2 },
      width, height, measured: { width, height },
      style: { ...node.style, width, height },
      className: "collie-landscape-component",
      data: {
        ...node.data,
        titleSize: node.data.shape === "database" ? 18 : 21,
        descriptionSize: 14,
        showDescription: node.data.showDescription ?? false,
        hideIcon: node.data.hideIcon ?? !(node.data.serviceLogo || node.data.serviceSymbol),
        ...(id === "router" ? { topConnectorCount: 4 } : {}),
      },
    };
  });

  const usedLegends = new Set<string>();
  const sections = collieLandscapeSections.flatMap(({ id, label, color, centers, frame }) => {
    const members = positioned.filter((node) => Object.hasOwn(centers, ids.get(node.id) ?? ""));
    if (!members.length) return [];
    const memberIds = members.map((node) => node.id);
    const saved = positioned.find((node) => node.data.shape === "legend" && !usedLegends.has(node.id) && (
      node.data.label.toLowerCase() === label.toLowerCase() ||
      (node.data.legendNodeIds ?? []).filter((member) => memberIds.includes(member)).length > memberIds.length / 2
    ));
    const legend = saved ?? n(`collie-section-${id}`, frame[0], frame[1], label, "", "legend", "dashboard", "cyan");
    usedLegends.add(legend.id);
    const [x, y, frameWidth, height] = frame;
    const width = collieLandscapeX(frameWidth);
    return [{
      ...legend,
      position: { x: collieLandscapeX(x), y },
      width, height, measured: { width, height },
      style: { ...legend.style, width, height, zIndex: -1 },
      className: "collie-landscape-section",
      data: {
        ...legend.data,
        legendColor: legend.data.legendColor ?? color,
        legendOpacity: legend.data.legendOpacity ?? 0.075,
        legendNodeIds: saved?.data.legendNodeIds ?? memberIds,
        showAreaLabel: true,
      },
    }];
  });
  const arranged = synchronizeLegendKey([
    ...sections,
    ...positioned.filter((node) => !usedLegends.has(node.id)),
    ...(positioned.some((node) => node.data.shape === "legend-key")
      ? []
      : [n("collie-landscape-key", 368, 1024, "Legend", "", "legend-key", "dashboard", "slate")]),
  ]).map((node) => {
    if (node.data.shape !== "legend-key") return node;
    const width = collieLandscapeX(942);
    const height = 142;
    return {
      ...node,
      position: { x: collieLandscapeX(368), y: 1024 },
      width, height, measured: { width, height },
      style: { ...node.style, width, height },
      className: "collie-landscape-key",
      data: { ...node.data, legendOrientation: "horizontal" as const, rotation: 0 },
    };
  });

  return {
    nodes: arranged,
    edges: edges.map((connector) => {
      const route = collieLandscapeRoutes[`${ids.get(connector.source)}:${ids.get(connector.target)}`];
      if (!route) return connector;
      const [sourceHandle, targetHandle, joints, label] = route;
      return {
        ...connector,
        sourceHandle, targetHandle,
        labelStyle: { ...connector.labelStyle, fontSize: 20 },
        data: {
          ...connector.data, bend: undefined,
          joints: joints?.map(([x, y]) => ({ x: collieLandscapeX(x), y })),
          labelPosition: label && { x: collieLandscapeX(label[0]), y: label[1] },
          labelOrientation: "horizontal",
        },
      };
    }),
  };
}

const { nodes: initialNodes, edges: initialEdges } = layoutCollieArchitecture(starterNodes, starterEdges);

const revisedLandscapeGroups: {
  label: string;
  frame: [x: number, y: number, width: number, height: number];
  cards: Record<string, [x: number, y: number, width: number, height?: number]>;
}[] = [
  {
    label: "client applications", frame: [54, 143, 236, 370],
    cards: {
      "react native mobile app": [172, 238, 182],
      "web browser": [172, 351, 182],
      "supabase jwt sessions direct client access is rls scoped": [172, 451, 182, 88],
    },
  },
  {
    label: "vercel cloud", frame: [368, 143, 240, 370],
    cards: {
      "web backend server end points": [488, 238, 190, 80],
      "web frontend": [488, 351, 182],
      "analytics delivery": [488, 451, 182],
    },
  },
  {
    label: "vps server", frame: [716, 143, 510, 705],
    cards: {
      "1 trigger intake": [830, 238, 190], "2 normalize and route": [830, 348, 190],
      "3 retrieve required data": [830, 458, 190], "4 invoke fastapi": [830, 568, 190],
      "5 persist and respond": [830, 678, 190], "fastapi service": [1132, 568, 154],
      "trusted server boundary": [1132, 678, 154, 80], "fastapi execution": [1132, 792, 154],
    },
  },
  {
    label: "external ai services", frame: [1275, 537, 193, 212],
    cards: { n8n: [1386, 678, 118, 80] },
  },
  {
    label: "supabase cloud", frame: [54, 556, 554, 187],
    cards: {
      "supabase auth": [145, 650, 142], "supabase storage": [330, 650, 153], "rls analytics views": [514, 650, 157, 80],
    },
  },
  {
    label: "pinecone cloud", frame: [216, 797, 228, 164],
    cards: { "semantic vector index": [330, 909, 170] },
  },
];

const revisedLandscapeRoutes: Record<string, CollieLandscapeRoute[]> = {
  "react native mobile app:web backend server end points": [["right", "left", undefined, [328, 219]]],
  "web browser:web frontend": [["right", "left"]],
  "web backend server end points:1 trigger intake": [["right-0", "left-0"]],
  "1 trigger intake:web backend server end points": [["left-1", "right-1"]],
  "1 trigger intake:2 normalize and route": [["bottom", "top"]],
  "2 normalize and route:3 retrieve required data": [["bottom", "top"]],
  "3 retrieve required data:4 invoke fastapi": [["bottom", "top"]],
  "4 invoke fastapi:5 persist and respond": [["bottom", "top"]],
  "4 invoke fastapi:fastapi service": [["right", "left", undefined, [990, 549]]],
  "5 persist and respond:trusted server boundary": [["right", "left", undefined, [990, 659]]],
  "trusted server boundary:n8n": [["right-0", "left-0", undefined, [1268, 640]]],
  "n8n:trusted server boundary": [["left-1", "right-1", undefined, [1268, 716]]],
  "supabase auth:react native mobile app": [["left-0", "left", [[14, 632], [14, 238]], [48, 218]]],
  "supabase auth:web browser": [["left-1", "left", [[33, 668], [33, 351]]]],
  "3 retrieve required data:supabase storage": [
    ["left-0", "bottom-2", [[682, 440], [682, 780], [350, 780]]],
    ["left-1", "bottom-3", [[661, 476], [661, 759], [387, 759]]],
  ],
  "rls analytics views:analytics delivery": [["top", "bottom", [[514, 531], [488, 531]], [514, 550]]],
  "fastapi execution:semantic vector index": [["bottom-0", "right-0", [[1094, 890], [430, 890]], [720, 890]]],
  "semantic vector index:fastapi execution": [["right-1", "bottom-1", [[430, 928], [1170, 928]], [720, 928]]],
  "semantic vector index:supabase storage": [["top", "bottom", [[330, 855], [455, 855], [455, 791], [330, 791]]]],
};

const revisedLandscapeName = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function layoutRevisedArchitecture(nodes: ArchitectureNode[], edges: Edge[]) {
  const names = new Map(nodes.filter((node) => !node.parentId).map((node) => [node.id, revisedLandscapeName(node.data.label)]));
  const savedNames = new Set(names.values());
  if (!["1 trigger intake", "5 persist and respond", "trusted server boundary", "semantic vector index"].every((name) => savedNames.has(name))) return null;

  const place = (node: ArchitectureNode, x: number, y: number, width: number, height: number, className: string): ArchitectureNode => ({
    ...node,
    position: { x, y },
    width, height, measured: { width, height },
    style: { ...node.style, width, height },
    className,
  });

  const positioned = nodes.map((node) => {
    const name = names.get(node.id) ?? "";
    if (node.data.shape === "legend") {
      const frame = revisedLandscapeGroups.find((group) => group.label === name)?.frame;
      if (!frame) return node;
      const section = place(node, ...frame, "collie-landscape-section revised-landscape-section");
      return { ...section, style: { ...section.style, zIndex: -1 }, data: { ...node.data, showAreaLabel: true, rotation: 0 } };
    }
    if (node.data.shape === "legend-key") {
      const key = place(node, 54, 14, 1414, 120, "collie-landscape-key");
      return { ...key, data: { ...node.data, legendOrientation: "horizontal" as const, rotation: 0 } };
    }
    const card = revisedLandscapeGroups.find((group) => Object.hasOwn(group.cards, name))?.cards[name];
    if (!card) return node;
    const [x, y, width, height = 72] = card;
    const component = place(node, x - width / 2, y - height / 2, width, height, "collie-landscape-component");
    return {
      ...component,
      data: {
        ...node.data,
        titleSize: name.startsWith("supabase jwt sessions") ? 16 : 21,
        descriptionSize: 14,
        leftConnectorCount: 2, rightConnectorCount: 2,
        bottomConnectorCount: name === "supabase storage" ? 4 : 2,
      },
    };
  });

  const routed = new Map<string, number>();
  return {
    nodes: synchronizeLegendKey(positioned),
    edges: edges.map((connector) => {
      const key = `${names.get(connector.source)}:${names.get(connector.target)}`;
      const routes = revisedLandscapeRoutes[key];
      if (!routes) return connector;
      const index = routed.get(key) ?? 0;
      routed.set(key, index + 1);
      const [sourceHandle, targetHandle, joints, label] = routes[index] ?? routes[0];
      return {
        ...connector,
        sourceHandle, targetHandle,
        style: { ...connector.style, strokeWidth: 2.6 },
        labelStyle: { ...connector.labelStyle, fontSize: key === "5 persist and respond:trusted server boundary" ? 16 : 17 },
        labelBgPadding: [4, 2] as [number, number],
        data: {
          ...connector.data, bend: undefined, keepLabelSize: true,
          joints: joints?.map(([x, y]) => ({ x, y })),
          labelPosition: label && { x: label[0], y: label[1] },
          labelOrientation: "horizontal",
        },
      };
    }),
  };
}

const userFlowNodes: ArchitectureNode[] = [
  n("uf-start", 80, 110, "Start", "Learner opens LemmaAI", "terminal", "play", "emerald"),
  n("uf-login", 80, 250, "Sign up / Log in", "Identity and learner profile", "service", "user", "cyan"),
  n("uf-practice", 80, 390, "Choose practice or scan problem", "Select a learning activity", "service", "input", "cyan"),
  n("uf-prompt", 590, 390, "Show Problem + Lemma prompt", "Adaptive learning prompt", "service", "bot", "violet"),
  n("uf-submit", 590, 540, "System checks submitted answer", "Evaluate learner response", "service", "brain", "cyan"),
  n("uf-response", 220, 650, "Student Response", "Correct, confused, or asks for help", "decision", "decision", "amber"),
  n("uf-hint", 350, 800, "Show Visual Hint", "Guide the learner with a hint", "service", "sparkles", "violet"),
  n("uf-outcome", 700, 890, "Answer outcome", "Correct or wrong", "decision", "decision", "amber"),
  n("uf-correct", 260, 1040, "Correct: reward + progress update", "Celebrate and record progress", "service", "check", "emerald"),
  n("uf-wrong", 820, 1040, "Wrong: hint/support + retry", "Explain and offer another try", "service", "input", "rose"),
  n("uf-continue", 590, 1210, "Continue next problem or finish practice", "Keep learning or end the session", "service", "route", "cyan"),
  n("uf-dashboard", 1190, 500, "Dashboard", "Parent tracking and learner progress", "service", "dashboard", "violet"),
  n("uf-review", 1190, 1030, "Review progress, weak skill, and engagement", "Parent / teacher insight", "service", "dashboard", "violet"),
  n("uf-end", 590, 1370, "End", "Practice session complete", "terminal", "check", "emerald"),
];

const userFlowEdges: Edge[] = [
  edge("uf-1", "uf-start", "uf-login"), edge("uf-2", "uf-login", "uf-practice"), edge("uf-3", "uf-practice", "uf-prompt"),
  edge("uf-4", "uf-prompt", "uf-submit"), edge("uf-5", "uf-submit", "uf-response"), edge("uf-6", "uf-response", "uf-hint", "Confused / help"),
  edge("uf-7", "uf-response", "uf-outcome", "Submitted answer"), edge("uf-8", "uf-hint", "uf-prompt", "Try again", true),
  edge("uf-9", "uf-outcome", "uf-correct", "Correct"), edge("uf-10", "uf-outcome", "uf-wrong", "Wrong"),
  edge("uf-11", "uf-correct", "uf-continue"), edge("uf-12", "uf-wrong", "uf-continue", "Retry"),
  edge("uf-13", "uf-continue", "uf-prompt", "Next problem", true), edge("uf-14", "uf-continue", "uf-end", "Finish"),
  edge("uf-15", "uf-prompt", "uf-dashboard", "Progress data"), edge("uf-16", "uf-dashboard", "uf-review"),
];

const shapeOptions: { value: NodeShape; label: string }[] = [
  { value: "service", label: "Service" },
  { value: "circle", label: "Circle" },
  { value: "pentagon", label: "Pentagon" },
  { value: "callout", label: "Callout" },
  { value: "arrow", label: "Arrow" },
  { value: "hexagon", label: "Hexagon" },
  { value: "triangle", label: "Triangle" },
  { value: "star", label: "Star" },
  { value: "parallelogram", label: "Parallelogram" },
  { value: "document", label: "Document" },
  { value: "header-card", label: "Header Card" },
  { value: "side-panel", label: "Side Panel" },
  { value: "left-panel", label: "Left Panel" },
  { value: "decision", label: "Diamond" },
  { value: "database", label: "ERD Table" },
  { value: "data-store", label: "Database" },
  { value: "fishbone-branch", label: "Cause Branch" },
  { value: "fishbone-circle", label: "Category Circle" },
  { value: "fishbone-spine", label: "Main Spine" },
  { value: "fishbone-template", label: "Complete Fishbone" },
  { value: "cloud", label: "Cloud" },
  { value: "terminal", label: "Start / End" },
  { value: "predefined-process", label: "Predefined Process" },
];

const shapeDrawerSections: { id: string; label: string; shapes: NodeShape[] }[] = [
  { id: "basic", label: "Shapes", shapes: ["service", "header-card", "side-panel", "left-panel", "circle", "pentagon", "callout", "arrow", "hexagon", "triangle", "star", "parallelogram", "document"] },
  { id: "flowchart", label: "Flowchart", shapes: ["service", "terminal", "predefined-process", "decision", "cloud", "data-store"] },
  { id: "erd", label: "ERD", shapes: ["database"] },
  { id: "fishbone", label: "Fishbone Diagram", shapes: ["fishbone-template", "fishbone-branch", "fishbone-circle"] },
];

const shapesByCategory: Record<Exclude<ComponentCategory, "service">, NodeShape[]> = {
  shape: shapeDrawerSections.find((section) => section.id === "basic")!.shapes,
  flowchart: shapeDrawerSections.find((section) => section.id === "flowchart")!.shapes,
  erd: shapeDrawerSections.find((section) => section.id === "erd")!.shapes,
  fishbone: shapeDrawerSections.find((section) => section.id === "fishbone")!.shapes,
};

const componentCategoryFor = (data: ArchitectureNodeData): ComponentCategory => {
  if (data.componentCategory) return data.componentCategory;
  if (data.serviceLogo || data.serviceSymbol) return "service";
  if (data.shape === "database") return "erd";
  if (["fishbone-branch", "fishbone-circle", "fishbone-spine", "fishbone-template"].includes(data.shape)) return "fishbone";
  if (["decision", "cloud", "terminal", "predefined-process", "data-store"].includes(data.shape)) return "flowchart";
  return "shape";
};

const defaultIconForShape = (shape: NodeShape): NodeIcon =>
  shape === "decision" ? "decision" : shape === "database" || shape === "data-store" ? "database" : shape === "cloud" ? "memory" : shape === "terminal" ? "play" : "server";

const GCASH_LOGO_PATH = "/gcash-icon.png";
const LEGACY_GCASH_LOGO_URL = "https://cdn.simpleicons.org/gcash/007DFE";

const replaceLegacyServiceLogos = (nodes: ArchitectureNode[]): ArchitectureNode[] =>
  nodes.map((node) => {
    let next = node;
    if (node.data.serviceLogo === LEGACY_GCASH_LOGO_URL) {
      next = { ...next, data: { ...next.data, serviceLogo: GCASH_LOGO_PATH } };
    }
    if ((node.id === "service-1786427960546" || node.data.label === "LemmaAI Tutoring System") && node.data.topConnectorCount === undefined) {
      next = { ...next, data: { ...next.data, topConnectorCount: 12 } };
    }
    return next;
  });

const servicePresets: { label: string; logo?: string; kind?: NonNullable<ArchitectureNodeData["serviceSymbol"]>; icon: NodeIcon; tone: NodeTone }[] = [
  { label: "Supabase", logo: "https://cdn.simpleicons.org/supabase/3FCF8E", icon: "database", tone: "emerald" },
  { label: "Vercel", logo: "https://cdn.simpleicons.org/vercel/000000", icon: "app", tone: "slate" },
  { label: "n8n", logo: "https://cdn.simpleicons.org/n8n/EA4B71", icon: "workflow", tone: "rose" },
  { label: "GCash", logo: GCASH_LOGO_PATH, icon: "app", tone: "cyan" },
  { label: "Cashflow", kind: "cashflow", icon: "storage", tone: "emerald" },
  { label: "Business Permit", kind: "business-permit", icon: "check", tone: "amber" },
  { label: "Business Owner", kind: "business-owner", icon: "user", tone: "violet" },
  { label: "Scoring", kind: "scoring", icon: "dashboard", tone: "rose" },
  { label: "Levels", kind: "levels", icon: "route", tone: "cyan" },
  { label: "Analytics", kind: "analytics", icon: "dashboard", tone: "violet" },
  { label: "Confidence Up", kind: "confidence-up", icon: "sparkles", tone: "emerald" },
  { label: "Current Access", kind: "current-access", icon: "session", tone: "cyan" },
  { label: "Fraud", kind: "fraud", icon: "alert", tone: "rose" },
  { label: "Received Guidance", kind: "received-guidance", icon: "check", tone: "violet" },
  { label: "Process", kind: "process", icon: "workflow", tone: "slate" },
  { label: "Financial Organization", kind: "financial-organization", icon: "storage", tone: "emerald" },
  { label: "Business Literacy", kind: "business-literacy", icon: "check", tone: "violet" },
  { label: "Business Leverage", kind: "business-leverage", icon: "sparkles", tone: "cyan" },
  { label: "Resolve Concern", kind: "resolve-concern", icon: "alert", tone: "amber" },
  { label: "Mobile", kind: "mobile", icon: "app", tone: "cyan" },
  { label: "Pinecone", logo: "/pinecone.svg", kind: "vector", icon: "storage", tone: "violet" },
  { label: "User", kind: "user", icon: "session", tone: "slate" },
  { label: "Computer", kind: "computer", icon: "app", tone: "cyan" },
  { label: "Server", kind: "server", icon: "server", tone: "slate" },
  { label: "Security", kind: "security", icon: "alert", tone: "rose" },
  { label: "Cloud", kind: "cloud", icon: "memory", tone: "cyan" },
  { label: "Domain / DNS", kind: "domain", icon: "network", tone: "violet" },
  { label: "Authentication", kind: "auth", icon: "session", tone: "emerald" },
  { label: "Protection", kind: "protection", icon: "alert", tone: "slate" },
  { label: "AI / Model", kind: "ai", icon: "brain", tone: "violet" },
];

function ShapeOutlinePreview({ shape, className }: { shape: NodeShape; className?: string }) {
  const svgProps = { className, viewBox: "0 0 32 26", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinejoin: "round" as const };
  if (shape === "circle") return <svg {...svgProps}><circle cx="16" cy="13" r="10" /></svg>;
  if (shape === "pentagon") return <svg {...svgProps}><path d="M16 2 29 11l-5 13H8L3 11Z" /></svg>;
  if (shape === "callout") return <svg {...svgProps}><path d="M3 3h26v15H14l-5 5 1-5H3Z" /></svg>;
  if (shape === "arrow") return <svg {...svgProps}><path d="M3 9h15V4l11 9-11 9v-5H3Z" /></svg>;
  if (shape === "hexagon") return <svg {...svgProps}><path d="m9 2 14 0 7 11-7 11H9L2 13Z" /></svg>;
  if (shape === "triangle") return <svg {...svgProps}><path d="M16 2 30 24H2Z" /></svg>;
  if (shape === "star") return <svg {...svgProps}><path d="m16 2 3.7 7.5 8.3 1.2-6 5.8 1.4 8.2-7.4-3.9-7.4 3.9 1.4-8.2-6-5.8 8.3-1.2Z" /></svg>;
  if (shape === "parallelogram") return <svg {...svgProps}><path d="M8 3h21l-5 20H3Z" /></svg>;
  if (shape === "document") return <svg {...svgProps}><path d="M3 3h26v17l-5-3-5 5-5-5-5 3-6-3Z" /></svg>;
  if (shape === "header-card") return <svg {...svgProps}><rect x="3" y="3" width="26" height="21" rx="1" /><path d="M3 9h26" /></svg>;
  if (shape === "side-panel") return <svg {...svgProps}><rect x="2" y="4" width="28" height="18" rx="1" /><path d="M8 4v18M24 4v18" /></svg>;
  if (shape === "left-panel") return <svg {...svgProps}><rect x="2" y="4" width="28" height="18" rx="1" /><path d="M8 4v18" /></svg>;
  if (shape === "decision") return <svg {...svgProps}><path d="m16 1 15 12-15 12L1 13Z" /></svg>;
  if (shape === "terminal") return <svg {...svgProps}><rect x="2" y="5" width="28" height="16" rx="8" /></svg>;
  if (shape === "predefined-process") return <svg {...svgProps}><rect x="2" y="4" width="28" height="18" rx="2" /><path d="M7 4v18M25 4v18" /></svg>;
  if (shape === "database") return <svg {...svgProps}><rect x="3" y="2" width="26" height="22" rx="1.5" /><path d="M3 8h26M3 13.5h26M3 19h26M11 8v16" /><circle cx="7" cy="10.75" r=".8" fill="currentColor" stroke="none" /></svg>;
  if (shape === "data-store") return <svg {...svgProps}><ellipse cx="16" cy="5" rx="11" ry="3" /><path d="M5 5v16c0 1.7 4.9 3 11 3s11-1.3 11-3V5" /><path d="M5 13c0 1.7 4.9 3 11 3s11-1.3 11-3" /></svg>;
  if (shape === "fishbone-branch") return <svg {...svgProps}><path d="M3 24 17 3M7 18h19m-15-6h16M15 6h14" /><path d="m26 15 3 3-3 3m1-12 3 3-3 3m-1-9 3-3-3-3" /></svg>;
  if (shape === "fishbone-circle") return <svg {...svgProps}><circle cx="12" cy="10" r="8" /><path d="M21 18h9M21 22h7" /></svg>;
  if (shape === "fishbone-template") return <svg {...svgProps}><path d="M2 14h28m-3-3 3 3-3 3M8 14 4 5m12 9-4-9m4 9-4 9m12-9-4 9" /><circle cx="4" cy="4" r="2.5" /><circle cx="12" cy="4" r="2.5" /><circle cx="12" cy="24" r="2.5" /><circle cx="20" cy="24" r="2.5" /></svg>;
  if (shape === "cloud") return <svg {...svgProps}><path d="M7 22h17a6 6 0 0 0 .7-12A8 8 0 0 0 9.5 8 6 6 0 0 0 7 22Z" /></svg>;
  return <svg {...svgProps}><rect x="3" y="4" width="26" height="18" rx="2" /></svg>;
}

const iconOptions: { value: NodeIcon; label: string }[] = [
  { value: "server", label: "Service" },
  { value: "decision", label: "Decision" },
  { value: "database", label: "Database" },
  { value: "storage", label: "Storage" },
  { value: "workflow", label: "Workflow" },
  { value: "worker", label: "Worker" },
  { value: "brain", label: "AI / ML" },
  { value: "bot", label: "Tutor" },
  { value: "dashboard", label: "Dashboard" },
  { value: "alert", label: "Alert" },
];

const fishboneIconOptions: { value: NodeIcon; label: string }[] = [
  { value: "user", label: "People" },
  { value: "workflow", label: "Process" },
  { value: "server", label: "Equipment" },
  { value: "database", label: "Data" },
  { value: "brain", label: "Knowledge" },
  { value: "route", label: "Environment" },
  { value: "check", label: "Quality" },
  { value: "alert", label: "Risk" },
];

const createNodeDraft = (): ArchitectureNodeData => ({
  label: "New Service",
  description: "Describe its responsibility",
  shape: "service",
  icon: "server",
  tone: "cyan",
  componentCategory: "shape",
  hideIcon: true,
});

const createLegendDraft = (): LegendDraft => ({
  label: "User",
  color: "#0ea5c6",
  opacity: 0.12,
  nodeIds: [],
});

const ACTIVE_WORKSPACE_KEY = "collieai-active-workspace-v1";
const ACTIVE_WORKFLOW_NAME_KEY = "collieai-active-workflow-name-v1";
const PAGE_INDEX_KEY = "collieai-architecture-pages-v1";
const LEGACY_STORAGE_KEY = "collieai-architecture-v1";
const WORKSPACE_META_KEY = "collieai-workspace-home-v1";
const EXTRA_WORKSPACES_KEY = "collieai-extra-workspaces-v1";
const defaultPages: DiagramPage[] = [{ id: "main", name: "Main architecture" }];

// Every workspace keeps its own pages, diagrams, history and animation data
// in localStorage.  The original "collie" workspace keeps its legacy keys so
// existing diagrams continue to load; all other workspaces use namespaced
// keys so a page id such as "main" never collides between workspaces.
const pageIndexKey = (workspaceId: string) =>
  workspaceId === "collie" ? PAGE_INDEX_KEY : `collieai-architecture-pages-${workspaceId}-v1`;
const pageStorageKey = (workspaceId: string, pageId: string) =>
  workspaceId === "collie"
    ? `collieai-architecture-page-${pageId}`
    : `collieai-architecture-page-${workspaceId}-${pageId}`;
const historyStorageKey = (workspaceId: string, pageId: string) =>
  workspaceId === "collie"
    ? `collieai-architecture-history-${pageId}`
    : `collieai-architecture-history-${workspaceId}-${pageId}`;
const animationStorageKey = (workspaceId: string, pageId: string) =>
  workspaceId === "collie"
    ? `collieai-animation-${pageId}`
    : `collieai-animation-${workspaceId}-${pageId}`;
const commentsStorageKey = (workspaceId: string, pageId: string) =>
  workspaceId === "collie"
    ? `collieai-comments-${pageId}`
    : `collieai-comments-${workspaceId}-${pageId}`;
const annotationsStorageKey = (workspaceId: string, pageId: string) =>
  workspaceId === "collie"
    ? `collieai-annotations-${pageId}`
    : `collieai-annotations-${workspaceId}-${pageId}`;
const MAX_HISTORY_ENTRIES = 20;
const MAX_DAILY_HISTORY_ENTRIES = 30;
const MAX_HISTORY_BYTES = 700_000;

const activeWorkspaceId = () =>
  typeof window !== "undefined"
    ? (window.localStorage.getItem(ACTIVE_WORKSPACE_KEY) ?? "collie")
    : "collie";

const workspaceApiUrl = () =>
  typeof window !== "undefined"
    ? `/api/workspace?id=${encodeURIComponent(activeWorkspaceId())}`
    : "/api/workspace?id=collie";
const isLocalRuntime = () =>
  typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const diagramSignature = (nodes: ArchitectureNode[], edges: Edge[]) =>
  JSON.stringify({ nodes: nodes.filter((node) => node.data.shape !== "comment"), edges }, (key, value) =>
    ["selected", "dragging", "resizing", "measured", "_animState"].includes(key) ? undefined : value,
  );

const describeDiagramChange = (
  previous: DiagramHistoryEntry | undefined,
  nodes: ArchitectureNode[],
  edges: Edge[],
) => {
  if (!previous) return "Created first saved version";
  const nodeDelta = nodes.length - previous.nodes.length;
  const edgeDelta = edges.length - previous.edges.length;
  const changes: string[] = [];
  if (nodeDelta > 0) changes.push(`Added ${nodeDelta} component${nodeDelta === 1 ? "" : "s"}`);
  if (nodeDelta < 0) changes.push(`Removed ${Math.abs(nodeDelta)} component${nodeDelta === -1 ? "" : "s"}`);
  if (edgeDelta > 0) changes.push(`Added ${edgeDelta} connection${edgeDelta === 1 ? "" : "s"}`);
  if (edgeDelta < 0) changes.push(`Removed ${Math.abs(edgeDelta)} connection${edgeDelta === -1 ? "" : "s"}`);
  return changes.join(" · ") || "Updated layout or content";
};

// Preserve the latest editing trail plus one snapshot per older day. A busy
// day can no longer push yesterday's work out of the version history.
const retainHistory = (entries: DiagramHistoryEntry[]) => {
  const recent = entries.slice(0, MAX_HISTORY_ENTRIES);
  const coveredDays = new Set(recent.map((entry) => new Date(entry.timestamp).toDateString()));
  const dailySnapshots: DiagramHistoryEntry[] = [];

  for (const entry of entries.slice(MAX_HISTORY_ENTRIES)) {
    const day = new Date(entry.timestamp).toDateString();
    if (coveredDays.has(day)) continue;
    coveredDays.add(day);
    dailySnapshots.push(entry);
    if (dailySnapshots.length === MAX_DAILY_HISTORY_ENTRIES) break;
  }

  const retained = [...recent, ...dailySnapshots];
  const withinBudget: DiagramHistoryEntry[] = [];
  let bytes = 2;
  for (const entry of retained) {
    const entryBytes = JSON.stringify(entry).length + 1;
    if (withinBudget.length > 0 && bytes + entryBytes > MAX_HISTORY_BYTES) break;
    withinBudget.push(entry);
    bytes += entryBytes;
  }
  return withinBudget;
};

const removeAnimationEdgeClasses = (className?: string) =>
  (className ?? "")
    .split(/\s+/)
    .filter((name) => name && name !== "anim-edge-active" && name !== "anim-edge-completed")
    .join(" ");

function FlowWorkspace({ onGoHome }: { onGoHome: () => void }) {
  const [nodes, setNodes, onNodesChange] = useNodesState<ArchitectureNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(normalizeEdgeStyles(initialEdges));
  const [renderedLabelBoxes, setRenderedLabelBoxes] = useState<Record<string, BoundingBox2D>>({});
  const updateEdgeLabelBox = useCallback((edgeId: string, box: BoundingBox2D | null) => {
    setRenderedLabelBoxes((current) => {
      const previous = current[edgeId];
      if (!box) {
        if (!previous) return current;
        const next = { ...current };
        delete next[edgeId];
        return next;
      }
      if (previous && previous.minX === box.minX && previous.maxX === box.maxX
        && previous.minY === box.minY && previous.maxY === box.maxY) return current;
      return { ...current, [edgeId]: box };
    });
  }, []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [canvasMode, setCanvasMode] = useState<"select" | "move">("select");
  const [alignmentGuides, setAlignmentGuides] = useState<AlignmentGuide[]>([]);
  const [drawPresentationOpen, setDrawPresentationOpen] = useState(false);
  const [presentationInteraction, setPresentationInteraction] = useState<"draw" | "comment" | "move" | "select">("draw");
  const [drawToolboxOpen, setDrawToolboxOpen] = useState(false);
  const [annotationTool, setAnnotationTool] = useState<AnnotationTool>("pen");
  const [annotationStrokes, setAnnotationStrokes] = useState<AnnotationStroke[]>([]);
  const [annotationConfig, setAnnotationConfig] = useState<Record<"pen" | "highlighter", AnnotationConfig>>({
    pen: { color: "#111827", thickness: 4, opacity: 1 },
    highlighter: { color: "#fde68a", thickness: 20, opacity: .42 },
  });
  const [eraserThickness, setEraserThickness] = useState(28);
  const [stopPresentationConfirm, setStopPresentationConfirm] = useState(false);
  const architectureShellRef = useRef<HTMLElement | null>(null);
  const activeAnnotationStrokeRef = useRef<string | null>(null);
  const skipAnnotationSaveRef = useRef(false);
  const [openShapeSections, setOpenShapeSections] = useState<Record<string, boolean>>({ services: false, basic: true, flowchart: true, erd: true, fishbone: true, icons: false });
  const [legendShapeFilter, setLegendShapeFilter] = useState<"all" | NodeShape>("all");
  const selectionClipboardRef = useRef<{ nodes: ArchitectureNode[]; edges: Edge[] } | null>(null);
  const undoHistoryRef = useRef<CanvasSnapshot[]>([]);
  const redoHistoryRef = useRef<CanvasSnapshot[]>([]);
  const latestCanvasSnapshotRef = useRef<CanvasSnapshot | null>(null);
  const latestCanvasSignatureRef = useRef("");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [legendCreatorOpen, setLegendCreatorOpen] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const [textPlacementMode, setTextPlacementMode] = useState(false);
  const [textDraft, setTextDraft] = useState<ArchitectureNodeData>({ label: "Text", description: "", shape: "text", icon: "sparkles", tone: "slate" });
  const [comments, setComments] = useState<DiagramComment[]>([]);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentPlacementMode, setCommentPlacementMode] = useState(false);
  const [commentComposer, setCommentComposer] = useState<{ position: { x: number; y: number }; screenX: number; screenY: number } | null>(null);
  const [commentThread, setCommentThread] = useState<{ id: string; position: { x: number; y: number } } | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [replyDraft, setReplyDraft] = useState("");
  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(null);
  const [commentActionsOpen, setCommentActionsOpen] = useState(false);
  const [docsExportOpen, setDocsExportOpen] = useState(false);
  const [docsExportMode, setDocsExportMode] = useState<DocsExportMode>("full-design");
  const [docsShowTitles, setDocsShowTitles] = useState(true);
  const [docsShowDescriptions, setDocsShowDescriptions] = useState(true);
  const [docsTitleScale, setDocsTitleScale] = useState(1);
  const [docsDescriptionScale, setDocsDescriptionScale] = useState(1);
  const [docsEdgeLabelScale, setDocsEdgeLabelScale] = useState(1);
  const [docsExportZoom, setDocsExportZoom] = useState(1);
  const [docsPreviewReady, setDocsPreviewReady] = useState(false);
  const [docsPreviewing, setDocsPreviewing] = useState(false);
  const [docsPreviewRefreshTick, setDocsPreviewRefreshTick] = useState(0);
  const [docsInspectZoom, setDocsInspectZoom] = useState(1);
  const [docsPreviewPan, setDocsPreviewPan] = useState({ x: 0, y: 0 });
  const docsPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const docsPreviewRenderIdRef = useRef(0);
  const docsPreviewInFlightRef = useRef(false);
  const docsPreviewDrag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [pages, setPages] = useState<DiagramPage[]>(defaultPages);
  const [trashedPages, setTrashedPages] = useState<DiagramPage[]>([]);
  const [activePageId, setActivePageId] = useState("main");
  const [workflowTitle, setWorkflowTitle] = useState("Workflow");
  const [pagesOpen, setPagesOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyEntries, setHistoryEntries] = useState<DiagramHistoryEntry[]>([]);
  const [autoSaveState, setAutoSaveState] = useState<"saved" | "saving">("saved");
  const [trashOpen, setTrashOpen] = useState(false);
  const [deleteIntent, setDeleteIntent] = useState<DeleteIntent | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [nodeDraft, setNodeDraft] = useState<ArchitectureNodeData>(createNodeDraft);
  const [selectedCreatorOption, setSelectedCreatorOption] = useState<string | null>(null);
  const [applyTitleSizeToAll, setApplyTitleSizeToAll] = useState(false);
  const [applyDescriptionSizeToAll, setApplyDescriptionSizeToAll] = useState(false);
  const [linkFishboneLineLengths, setLinkFishboneLineLengths] = useState(false);
  const [defaultEdgeStrokeWidth, setDefaultEdgeStrokeWidth] = useState(1.7);
  const [defaultEdgeColor, setDefaultEdgeColor] = useState("#000000");
  const [applyThicknessToAll, setApplyThicknessToAll] = useState(false);
  const [applyColorToAll, setApplyColorToAll] = useState(false);
  const [legendDraft, setLegendDraft] = useState<LegendDraft>(createLegendDraft);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const historyReadyRef = useRef(false);
  const lastHistorySignatureRef = useRef("");
  const [animationOpen, setAnimationOpen] = useState(false);
  const [animationMode, setAnimationMode] = useState<"editing" | "presentation">("editing");
  const [animationSequences, setAnimationSequences] = useState<AnimationSequence[]>([]);
  const [animationBranchChoices, setAnimationBranchChoices] = useState<Record<string, string>>({});
  const [activeSequenceId, setActiveSequenceId] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [animationPlaying, setAnimationPlaying] = useState(false);
  const [animationPaused, setAnimationPaused] = useState(false);
  const [animActiveIds, setAnimActiveIds] = useState<Set<string>>(new Set());
  const [animCompletedIds, setAnimCompletedIds] = useState<Set<string>>(new Set());
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const commentPopupFrameRef = useRef<number | null>(null);
  const commentThreadPopupRef = useRef<HTMLElement | null>(null);
  const commentComposerPopupRef = useRef<HTMLElement | null>(null);
  // In custom-flow mode, consecutive node clicks are treated as a route.  This
  // keeps the authoring interaction focused on the boxes while playback uses
  // the real connector between them.
  const customFlowStartNodeRef = useRef<string | null>(null);
  const textSizeMeasureTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Stable refs so the keydown handler (registered early) can call groupNodes /
  // ungroupNodes even though those useCallback hooks are declared further down.
  const groupNodesRef = useRef<() => void>(() => {});
  const ungroupNodesRef = useRef<(id: string) => void>(() => {});
  const { fitView, getViewport, screenToFlowPosition, flowToScreenPosition } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  // The active workspace is fixed for the lifetime of this FlowWorkspace
  // mount (the home screen sets it right before opening the workspace),
  // so capture it once and reuse it for every namespaced storage key.
  const workspaceId = useRef<string>(activeWorkspaceId());
  // Set once the initial cloud snapshot for this workspace has been applied.
  // Until then, local-to-cloud sync is suspended so stale local data cannot
  // be pushed back to the cloud and re-corrupt the workspace.
  const cloudHydratedRef = useRef(false);
  const commentMarkers = (items: DiagramComment[]) => items.map(commentNode);
  const erdLayoutSignature = nodes
    .filter((node) => node.data.shape === "database")
    .map((node) => `${node.id}:${node.data.erdExpanded ? 1 : 0}:${normalizeErdColumns(node.data.erdColumns).map((column) => `${column.id}=${column.name}`).join(",")}`)
    .join("|");

  useEffect(() => {
    const erdNodeIds = nodes.filter((node) => node.data.shape === "database").map((node) => node.id);
    if (!erdNodeIds.length) return;
    const frame = requestAnimationFrame(() => updateNodeInternals(erdNodeIds));
    return () => cancelAnimationFrame(frame);
  }, [erdLayoutSignature, updateNodeInternals]);

  useEffect(() => {
    skipAnnotationSaveRef.current = true;
    try {
      const stored = JSON.parse(window.localStorage.getItem(annotationsStorageKey(workspaceId.current, activePageId)) ?? "[]");
      setAnnotationStrokes(Array.isArray(stored) ? stored : []);
    } catch {
      setAnnotationStrokes([]);
    }
  }, [activePageId]);

  useEffect(() => {
    if (skipAnnotationSaveRef.current) {
      skipAnnotationSaveRef.current = false;
      return;
    }
    setLocalStorageItem(
      annotationsStorageKey(workspaceId.current, activePageId),
      JSON.stringify(annotationStrokes),
    );
  }, [activePageId, annotationStrokes]);

  const createCanvasSnapshot = useCallback((): CanvasSnapshot => {
    // Selection is UI state, not a diagram edit. Removing it also prevents a
    // marquee selection from creating an undo step.
    const snapshot = {
      nodes: nodes.map(({ selected: _selected, ...node }) => ({ ...node })),
      edges: edges.map(({ selected: _selected, ...edgeItem }) => ({ ...edgeItem })),
    };
    return JSON.parse(JSON.stringify(snapshot)) as CanvasSnapshot;
  }, [edges, nodes]);

  useEffect(() => {
    const snapshot = createCanvasSnapshot();
    const signature = JSON.stringify(snapshot);
    if (!latestCanvasSnapshotRef.current) {
      latestCanvasSnapshotRef.current = snapshot;
      latestCanvasSignatureRef.current = signature;
      return;
    }
    if (signature === latestCanvasSignatureRef.current) return;

    // Coalesce rapid pointer updates (such as dragging a node) into one undo
    // entry while preserving every meaningful diagram edit.
    const timer = window.setTimeout(() => {
      if (signature === latestCanvasSignatureRef.current) return;
      undoHistoryRef.current = [...undoHistoryRef.current.slice(-49), latestCanvasSnapshotRef.current!];
      redoHistoryRef.current = [];
      latestCanvasSnapshotRef.current = snapshot;
      latestCanvasSignatureRef.current = signature;
    }, 300);
    return () => window.clearTimeout(timer);
  }, [createCanvasSnapshot]);

  // Keep copying inside the canvas so users can duplicate a marquee-selected
  // group without writing diagram data to the operating system clipboard.
  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null) => {
      const element = target instanceof HTMLElement ? target : null;
      return Boolean(element?.closest("input, textarea, [contenteditable='true']"));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (animationMode === "presentation" || isEditableTarget(event.target)) return;
      const modifier = event.metaKey || event.ctrlKey;
      if (!modifier) return;

      const key = event.key.toLowerCase();
      const wantsRedo = (key === "z" && event.shiftKey) || key === "y";
      if (key === "z" || wantsRedo) {
        const history = wantsRedo ? redoHistoryRef.current : undoHistoryRef.current;
        const target = history.pop();
        const current = latestCanvasSnapshotRef.current;
        if (!target || !current) return;
        if (wantsRedo) undoHistoryRef.current.push(current);
        else redoHistoryRef.current.push(current);
        latestCanvasSnapshotRef.current = target;
        latestCanvasSignatureRef.current = JSON.stringify(target);
        setNodes(target.nodes);
        setEdges(target.edges);
        setSelectedId(null);
        setSelectedEdgeId(null);
        event.preventDefault();
        return;
      }

      if (key === "c") {
        const marqueeSelectedNodes = nodes.filter((node) => node.selected);
        const clickedNode = selectedId ? nodes.find((node) => node.id === selectedId) : null;
        const selectedNodes = marqueeSelectedNodes.length
          ? marqueeSelectedNodes
          : clickedNode ? [clickedNode] : [];
        if (!selectedNodes.length) return;
        const selectedIds = new Set(selectedNodes.map((node) => node.id));
        selectionClipboardRef.current = {
          nodes: selectedNodes.map((node) => {
            const { onLabelChange, onEditingChange, onTextStyleChange, onTextEditingChange, ...data } = node.data;
            return { ...node, data: { ...data }, selected: false };
          }),
          edges: edges.filter((edgeItem) => selectedIds.has(edgeItem.source) && selectedIds.has(edgeItem.target))
            .map((edgeItem) => ({ ...edgeItem, selected: false })),
        };
        event.preventDefault();
        return;
      }

      if (key === "g") {
        if (event.shiftKey) {
          // Ctrl+Shift+G — ungroup the currently selected group node
          const group = selectedId ? nodes.find((node) => node.id === selectedId && node.data.shape === "group") : null;
          if (group) ungroupNodesRef.current(group.id);
        } else {
          // Ctrl+G — group all currently selected nodes
          groupNodesRef.current();
        }
        event.preventDefault();
        return;
      }

      if (key !== "v" || !selectionClipboardRef.current) return;
      const copied = selectionClipboardRef.current;
      const idMap = new Map(copied.nodes.map((node) => [node.id, `${node.id}-copy-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`]));
      const pastedNodes = copied.nodes.map((node) => ({
        ...node,
        id: idMap.get(node.id)!,
        position: { x: node.position.x + 48, y: node.position.y + 48 },
        selected: true,
        data: {
          ...node.data,
          legendNodeIds: node.data.legendNodeIds?.map((id) => idMap.get(id) ?? id),
        },
      }));
      const pastedEdges = copied.edges.map((edgeItem) => ({
        ...edgeItem,
        id: `${edgeItem.id}-copy-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        source: idMap.get(edgeItem.source)!,
        target: idMap.get(edgeItem.target)!,
        selected: true,
      }));
      setNodes((current) => synchronizeLegendKey([...current.map((node) => ({ ...node, selected: false })), ...pastedNodes]));
      setEdges((current) => [...current.map((edgeItem) => ({ ...edgeItem, selected: false })), ...pastedEdges]);
      setSelectedId(pastedNodes[0]?.id ?? null);
      setSelectedEdgeId(null);
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [animationMode, edges, nodes, selectedId, setEdges, setNodes]);

  useEffect(() => {
    setWorkflowTitle(window.localStorage.getItem(ACTIVE_WORKFLOW_NAME_KEY) || "Workflow");
  }, []);

  useEffect(() => {
    // React Flow's internal ResizeObserver can occasionally finish a resize
    // after the browser's delivery pass. It is non-fatal, but Vite displays it
    // as a full-screen error. Suppress that browser-only notification only.
    const resizeObserverMessage =
      "ResizeObserver loop completed with undelivered notifications";
    const isResizeObserverNotification = (value: unknown) =>
      String(value instanceof Error ? value.message : value).includes(resizeObserverMessage);

    const suppressResizeObserverNotification = (event: ErrorEvent) => {
      if (!isResizeObserverNotification(event.error ?? event.message)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const suppressResizeObserverRejection = (event: PromiseRejectionEvent) => {
      if (!isResizeObserverNotification(event.reason)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    // Vinext installs its listener before the application hydrates. Guard its
    // overlay root as a fallback and leave it visible for every genuine error.
    const updateVinextOverlayVisibility = () => {
      const overlayRoot = document.getElementById("__vinext_dev_error_overlay_root");
      if (!overlayRoot) return;
      overlayRoot.style.display = overlayRoot.textContent?.includes(resizeObserverMessage)
        ? "none"
        : "";
    };
    const overlayObserver = new MutationObserver(updateVinextOverlayVisibility);
    overlayObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    updateVinextOverlayVisibility();

    window.addEventListener("error", suppressResizeObserverNotification, true);
    window.addEventListener("unhandledrejection", suppressResizeObserverRejection, true);
    return () => {
      overlayObserver.disconnect();
      window.removeEventListener("error", suppressResizeObserverNotification, true);
      window.removeEventListener("unhandledrejection", suppressResizeObserverRejection, true);
    };
  }, []);

  useEffect(() => {
    const wsId = workspaceId.current;
    const restore = (pages: DiagramPage[], trashed: DiagramPage[], activeId: string) => {
      setPages(pages);
      setTrashedPages(trashed);
      setActivePageId(activeId);
    };
    try {
      const savedIndex = window.localStorage.getItem(pageIndexKey(wsId));
      let parsedIndex = savedIndex
        ? (JSON.parse(savedIndex) as {
            pages?: DiagramPage[];
            trashedPages?: DiagramPage[];
            activePageId?: string;
          })
        : null;
      if (wsId === DFD_WORKSPACE_ID) {
        const currentPages = parsedIndex?.pages?.length ? [...parsedIndex.pages] : [...defaultPages];
        let processPage = currentPages.find(
          (page) => page.id === DFD_PROCESS_3_1_PAGE_ID || page.name.trim() === DFD_PROCESS_3_1_PAGE_NAME,
        );
        if (!processPage) {
          processPage = { id: DFD_PROCESS_3_1_PAGE_ID, name: DFD_PROCESS_3_1_PAGE_NAME };
          currentPages.push(processPage);
        }
        const diagramKey = pageStorageKey(wsId, processPage.id);
        const storedDiagram = window.localStorage.getItem(diagramKey);
        let diagramIsBlank = true;
        if (storedDiagram) {
          try {
            const parsed = JSON.parse(storedDiagram) as { nodes?: ArchitectureNode[]; edges?: Edge[] };
            diagramIsBlank = !(parsed.nodes?.length || parsed.edges?.length);
          } catch {
            diagramIsBlank = true;
          }
        }
        if (diagramIsBlank) {
          setLocalStorageItem(diagramKey, JSON.stringify(dfdProcess31Diagram));
        }
        parsedIndex = {
          pages: currentPages,
          trashedPages: parsedIndex?.trashedPages ?? [],
          activePageId: parsedIndex?.activePageId ?? currentPages[0].id,
        };
        setLocalStorageItem(pageIndexKey(wsId), JSON.stringify(parsedIndex));
      }
      const restoredPages = parsedIndex?.pages?.length ? parsedIndex.pages : defaultPages;
      const restoredActive =
        restoredPages.find((page) => page.id === parsedIndex?.activePageId)?.id ??
        restoredPages[0].id;
      const storedComments = window.localStorage.getItem(commentsStorageKey(wsId, restoredActive));
      const restoredComments = storedComments ? (JSON.parse(storedComments) as DiagramComment[]) : [];
      setComments(restoredComments);
      const pageData =
        window.localStorage.getItem(pageStorageKey(wsId, restoredActive)) ??
        (restoredActive === "main" && wsId === "collie"
          ? window.localStorage.getItem(LEGACY_STORAGE_KEY)
          : null);

      restore(restoredPages, parsedIndex?.trashedPages ?? [], restoredActive);
      const storedHistory = window.localStorage.getItem(historyStorageKey(wsId, restoredActive));
      const restoredHistory = storedHistory
        ? (JSON.parse(storedHistory) as DiagramHistoryEntry[])
        : [];
      setHistoryEntries(restoredHistory);
      lastHistorySignatureRef.current = restoredHistory[0]
        ? diagramSignature(restoredHistory[0].nodes, restoredHistory[0].edges)
        : "";
      const storedAnimation = window.localStorage.getItem(animationStorageKey(wsId, restoredActive));
      if (storedAnimation) {
        try {
          const parsed = JSON.parse(storedAnimation) as {
            sequences?: AnimationSequence[];
            activeSequenceId?: string;
            branchChoices?: Record<string, string>;
          };
          setAnimationSequences(parsed.sequences ?? []);
          setAnimationBranchChoices(parsed.branchChoices ?? {});
          if (parsed.activeSequenceId && (parsed.sequences ?? []).some((s: AnimationSequence) => s.id === parsed.activeSequenceId)) {
            setActiveSequenceId(parsed.activeSequenceId);
          }
        } catch { /* ignore */ }
      }
      if (pageData) {
        const parsed = JSON.parse(pageData) as { nodes?: ArchitectureNode[]; edges?: Edge[] };
        setNodes(synchronizeLegendKey([...replaceLegacyServiceLogos(parsed.nodes ?? []), ...commentMarkers(restoredComments)]));
        setEdges(normalizeEdgeStyles(parsed.edges ?? []));
      } else if (wsId !== "collie" || restoredActive !== "main") {
        // A workspace other than the original collie one starts (and stays)
        // empty until the user adds content.  Only the default collie "main"
        // page falls back to the bundled demo diagram when nothing is saved.
        setNodes([]);
        setEdges([]);
      }
      // Always reconcile with the cloud snapshot for this workspace.  This
      // repairs stale local data (such as a page name leaked from another
      // workspace before storage was namespaced) and keeps every workspace
      // consistent with its own cloud copy.
      if (isLocalRuntime()) {
        // Localhost is the authoring source. It stays local until the user
        // explicitly pushes the complete workspace from the home page.
        cloudHydratedRef.current = true;
      } else void fetch(workspaceApiUrl())
        .then((response) => response.json())
        .then((body) => {
          const cloud = body.data as {
            pages?: DiagramPage[];
            trashedPages?: DiagramPage[];
            activePageId?: string;
            diagrams?: Record<string, { nodes?: ArchitectureNode[]; edges?: Edge[] }>;
          } | null;
          if (!cloud?.pages?.length) {
            // No cloud snapshot for this workspace yet.
            if (pageData || savedIndex) {
              // It already has local data (e.g. before its first cloud sync),
              // so keep it instead of resetting to a blank page.
              return;
            }
            if (wsId === "collie") {
              // Brand-new default workspace: keep the bundled starter diagram.
              return;
            }
            restore(defaultPages, [], defaultPages[0].id);
            setNodes([]);
            setEdges([]);
            return;
          }
          const cloudActive = cloud.pages.find((page) => page.id === cloud.activePageId)?.id ?? cloud.pages[0].id;
          const cloudDiagram = cloud.diagrams?.[cloudActive];
          if (!cloudDiagram) return;
          setLocalStorageItem(pageIndexKey(wsId), JSON.stringify({ pages: cloud.pages, trashedPages: cloud.trashedPages ?? [], activePageId: cloudActive }));
          Object.entries(cloud.diagrams ?? {}).forEach(([pageId, diagram]) => {
            setLocalStorageItem(pageStorageKey(wsId, pageId), JSON.stringify(diagram));
          });
          restore(cloud.pages, cloud.trashedPages ?? [], cloudActive);
          setNodes(synchronizeLegendKey([...replaceLegacyServiceLogos(cloudDiagram.nodes ?? []), ...commentMarkers(restoredComments)]));
          setEdges(normalizeEdgeStyles(cloudDiagram.edges ?? []));
        })
        .catch(() => undefined)
        .finally(() => {
          cloudHydratedRef.current = true;
        });
    } catch {
      window.localStorage.removeItem(pageIndexKey(wsId));
      cloudHydratedRef.current = true;
    }
    window.setTimeout(() => {
      historyReadyRef.current = true;
    }, 0);
  }, [setEdges, setNodes]);

  const selectedNode = nodes.find((node) => node.id === selectedId) ?? null;
  const selectedComponentCategory = selectedNode ? componentCategoryFor(selectedNode.data) : null;
  const selectedTextTarget = selectedNode?.data.editingTextTarget;
  const selectedTextStyle = selectedTextTarget === "description"
    ? (selectedNode?.data.descriptionTextStyle ?? {})
    : selectedTextTarget === "header"
      ? (selectedNode?.data.headerTextStyle ?? {})
      : (selectedNode?.data.titleTextStyle ?? {});
  const activeCommentThread = commentThread
    ? comments.find((comment) => comment.id === commentThread.id) ?? null
    : null;
  const commentComposerScreen = commentComposer ? flowToScreenPosition(commentComposer.position) : null;
  const commentThreadScreen = commentThread ? flowToScreenPosition(commentThread.position) : null;
  const commentPopupPosition = (screen: { x: number; y: number } | null, _width: number, height: number) => {
    if (!screen) return null;
    const gap = 16;
    return {
      left: screen.x + gap,
      top: Math.max(8, Math.min(screen.y - 18, window.innerHeight - height)),
    };
  };
  const commentThreadPopupPosition = commentPopupPosition(commentThreadScreen, 420, 450);
  const commentComposerPopupPosition = commentPopupPosition(commentComposerScreen, 340, 230);
  const updateOpenCommentPopupPositions = () => {
    if (commentThread && commentThreadPopupRef.current) {
      const position = commentPopupPosition(flowToScreenPosition(commentThread.position), 420, 450);
      if (position) Object.assign(commentThreadPopupRef.current.style, position);
    }
    if (commentComposer && commentComposerPopupRef.current) {
      const position = commentPopupPosition(flowToScreenPosition(commentComposer.position), 340, 230);
      if (position) Object.assign(commentComposerPopupRef.current.style, position);
    }
  };
  const scheduleOpenCommentPopupPositionUpdate = () => {
    if ((!commentThread && !commentComposer) || commentPopupFrameRef.current !== null) return;
    commentPopupFrameRef.current = requestAnimationFrame(() => {
      commentPopupFrameRef.current = null;
      updateOpenCommentPopupPositions();
    });
  };
  const selectedLegend = selectedNode?.data.shape === "legend" ? selectedNode : null;
  const selectedLegendKey = selectedNode?.data.shape === "legend-key" ? selectedNode : null;
  const selectedEdge = edges.find((edgeItem) => edgeItem.id === selectedEdgeId) ?? null;
  const selectedEdgeSourceNode = selectedEdge ? nodes.find((node) => node.id === selectedEdge.source) : null;
  const selectedEdgeTargetNode = selectedEdge ? nodes.find((node) => node.id === selectedEdge.target) : null;
  const selectedEdgeIsErd = selectedEdgeSourceNode?.data.shape === "database" && selectedEdgeTargetNode?.data.shape === "database";
  const selectedEdgeLineStyle: ConnectorLineStyle =
    ((selectedEdge?.data as { lineStyle?: ConnectorLineStyle } | undefined)?.lineStyle) ??
    (selectedEdge?.animated ? "dashed" : "solid");
  const historyGroups = historyEntries.reduce<{ key: string; label: string; entries: DiagramHistoryEntry[] }[]>(
    (groups, entry) => {
      const date = new Date(entry.timestamp);
      const key = [date.getFullYear(), date.getMonth(), date.getDate()].join("-");
      const existing = groups.find((group) => group.key === key);
      if (existing) {
        existing.entries.push(entry);
        return groups;
      }
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const isSameDay = (candidate: Date) =>
        candidate.getFullYear() === date.getFullYear() &&
        candidate.getMonth() === date.getMonth() &&
        candidate.getDate() === date.getDate();
      groups.push({
        key,
        label: isSameDay(today)
          ? "Today"
          : isSameDay(yesterday)
            ? "Yesterday"
            : date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }),
        entries: [entry],
      });
      return groups;
    },
    [],
  );
  const componentNodes = nodes.filter(
    (node) => node.data.shape !== "legend" && node.data.shape !== "legend-key" && node.data.shape !== "comment",
  );
  const updateSelected = useCallback(
    (patch: Partial<ArchitectureNodeData>) => {
      if (!selectedId) return;
      setNodes((current) => {
        const selectedShape = current.find((node) => node.id === selectedId)?.data.shape;
        const updated = current.map((node) =>
          node.id === selectedId ? { ...node, data: { ...node.data, ...patch } } : node,
        );
        return selectedShape === "legend" ? synchronizeLegendKey(updated) : updated;
      });
    },
    [selectedId, setNodes],
  );

  const flipLegendNode = useCallback(() => {
    if (!selectedId) return;
    setNodes((current) =>
      current.map((node) => {
        if (node.id !== selectedId) return node;
        const currentAngle = node.data.rotation ?? 0;
        const nextAngle = (currentAngle + 90) % 360;
        return {
          ...node,
          data: {
            ...node.data,
            rotation: nextAngle,
          },
        };
      }),
    );
  }, [selectedId, setNodes]);

  const setLegendRotation = useCallback((angle: number) => {
    if (!selectedId) return;
    setNodes((current) =>
      current.map((node) => {
        if (node.id !== selectedId) return node;
        return {
          ...node,
          data: {
            ...node.data,
            rotation: angle,
          },
        };
      }),
    );
  }, [selectedId, setNodes]);

  const swapLegendDimensions = useCallback(() => {
    if (!selectedId) return;
    setNodes((current) =>
      current.map((node) => {
        if (node.id !== selectedId) return node;
        const curW = Number(node.style?.width ?? node.width ?? 250);
        const curH = Number(node.style?.height ?? node.height ?? 240);
        return {
          ...node,
          width: curH,
          height: curW,
          style: {
            ...node.style,
            width: curH,
            height: curW,
          },
        };
      }),
    );
  }, [selectedId, setNodes]);

  const setLegendLayout = useCallback((layout: "vertical" | "horizontal" | "auto") => {
    if (!selectedId) return;
    setNodes((current) =>
      current.map((node) => {
        if (node.id !== selectedId) return node;
        const entryCount = node.data.legendEntries?.length ?? 1;
        let newW = Number(node.style?.width ?? node.width ?? 250);
        let newH = Number(node.style?.height ?? node.height ?? 240);
        if (layout === "horizontal") {
          newW = Math.max(460, entryCount * 130 + 70);
          newH = 110;
        } else if (layout === "vertical") {
          newW = 250;
          newH = 67 + entryCount * 43;
        }
        return {
          ...node,
          width: newW,
          height: newH,
          style: {
            ...node.style,
            width: newW,
            height: newH,
          },
          data: {
            ...node.data,
            legendOrientation: layout,
          },
        };
      }),
    );
  }, [selectedId, setNodes]);

  const updateSelectedFishbone = useCallback((patch: Partial<ArchitectureNodeData>) => {
    if (!selectedId) return;
    setNodes((current) => current.map((node) => {
      if (node.id !== selectedId) return node;
      const data = { ...node.data, ...patch };
      if (data.shape !== "fishbone-branch") return { ...node, data };
      const count = Math.max(1, Math.min(8, Math.round(data.fishboneLineCount ?? 3)));
      const labels = Array.from({ length: count }, (_, index) => data.fishboneLabels?.[index] ?? `Cause ${index + 1}`);
      const lineLengths = Array.from({ length: count }, (_, index) => Math.max(0, Math.min(100, data.fishboneLineLengths?.[index] ?? 100)));
      const textSize = Math.max(8, Math.min(32, data.fishboneTextSize ?? data.fishboneLabelSizes?.[0] ?? 11));
      const width = Number.parseFloat(String(node.style?.width ?? node.width ?? defaultShapeSize("fishbone-branch").width));
      const height = 82 + count * 42;
      return { ...node, width, height, data: { ...data, fishboneLineCount: count, fishboneLabels: labels, fishboneLineLengths: lineLengths }, style: { ...node.style, width, height } };
    }));
    window.setTimeout(() => updateNodeInternals(selectedId), 0);
  }, [selectedId, setNodes, updateNodeInternals]);

  const updateSelectedTextStyle = (patch: Partial<ComponentTextStyle>) => {
    if (!selectedTextTarget) return;
    updateSelected(selectedTextTarget === "title"
      ? { titleTextStyle: { ...selectedTextStyle, ...patch } }
      : selectedTextTarget === "header"
        ? { headerTextStyle: { ...selectedTextStyle, ...patch } }
        : { descriptionTextStyle: { ...selectedTextStyle, ...patch } });
  };

  const updateTextSize = (key: "titleSize" | "descriptionSize" | "headerSize", value: number, applyToAll: boolean) => {
    if (!selectedId) return;
    const affectedNodeIds: string[] = [];
    setNodes((current) =>
      current.map((node) => {
        const isComponent = node.data.shape !== "legend" && node.data.shape !== "legend-key";
        if (!isComponent || (!applyToAll && node.id !== selectedId)) return node;
        affectedNodeIds.push(node.id);
        const nextData = { ...node.data, [key]: value };
        if (!node.data.autoGrowWithText) return { ...node, data: nextData };
        const base = defaultShapeSize(node.data.shape);
        const textScale = Math.max(
          1,
          (nextData.titleSize || 13) / 13,
          (nextData.descriptionSize || 10) / 10,
          (nextData.headerSize || 11) / 11,
        );
        const shapeScale = 1 + (textScale - 1) * 0.55;
        const requiredWidth = Math.ceil(base.width * shapeScale);
        const requiredHeight = Math.ceil(base.height * shapeScale);
        return {
          ...node,
          data: nextData,
          // Keep React Flow's measured node box in sync with the card style.
          // Without these two properties, some nodes keep their old outer
          // dimensions after a global text-size update.
          width: requiredWidth,
          height: requiredHeight,
          style: {
            ...node.style,
            // This is derived from the text scale, so reducing text restores
            // the node to its normal compact dimensions as well.
            width: requiredWidth,
            height: requiredHeight,
          },
        };
      }),
    );
    // React Flow needs one post-render measurement for the actively selected
    // node (its resize handles are mounted there). Updating every node on
    // every slider tick is costly and makes the “apply to all” slider lag.
    if (textSizeMeasureTimerRef.current) window.clearTimeout(textSizeMeasureTimerRef.current);
    textSizeMeasureTimerRef.current = window.setTimeout(() => {
      // One batched post-render measurement updates every connection anchor
      // without making the global slider wait for one node at a time.
      updateNodeInternals(affectedNodeIds);
      textSizeMeasureTimerRef.current = null;
    }, 0);
  };

  const updateAutoGrowWithText = (enabled: boolean) => {
    if (!selectedId) return;
    setNodes((current) => current.map((node) => {
      if (node.id !== selectedId) return node;
      const nextData = { ...node.data, autoGrowWithText: enabled };
      if (!enabled) return { ...node, data: nextData };
      const base = defaultShapeSize(node.data.shape);
      const textScale = Math.max(1, (nextData.titleSize || 13) / 13, (nextData.descriptionSize || 10) / 10, (nextData.headerSize || 11) / 11);
      const shapeScale = 1 + (textScale - 1) * 0.55;
      const width = Math.ceil(base.width * shapeScale);
      const height = Math.ceil(base.height * shapeScale);
      return { ...node, data: nextData, width, height, style: { ...node.style, width, height } };
    }));
    window.setTimeout(() => updateNodeInternals(selectedId), 0);
  };

  const onConnect = useCallback(
    (connection: Connection) => {
      const isErdRelationship = nodes.find((node) => node.id === connection.source)?.data.shape === "database"
        && nodes.find((node) => node.id === connection.target)?.data.shape === "database";
      setEdges((current) =>
        addEdge(
          {
            ...connection,
            // Use the responsive connector path for user-created links. It
            // stays directly straight for nearby ports and only routes when
            // there is enough distance to need a corner.
            type: "flowing",
            markerEnd: { type: MarkerType.ArrowClosed, color: defaultEdgeColor },
            style: { stroke: defaultEdgeColor, strokeWidth: defaultEdgeStrokeWidth },
            labelStyle: { fill: "#000000", fontWeight: 700, fontSize: 12 },
            labelBgStyle: { fill: "#ffffff", fillOpacity: 1, stroke: "#ffffff", strokeWidth: 4 },
            labelBgPadding: [6, 4],
            labelBgBorderRadius: 5,
            data: isErdRelationship
              ? { sourceCardinality: "one" satisfies ErdCardinality, targetCardinality: "many" satisfies ErdCardinality }
              : undefined,
          },
          current,
        ),
      );
    },
    [nodes, setEdges, defaultEdgeColor, defaultEdgeStrokeWidth],
  );

  const isValidConnection = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.sourceHandle) return true;
      return !edges.some(
        (edgeItem) =>
          (edgeItem.source === connection.source && edgeItem.sourceHandle === connection.sourceHandle)
          || (edgeItem.target === connection.source && edgeItem.targetHandle === connection.sourceHandle)
          || (Boolean(connection.target && connection.targetHandle)
            && ((edgeItem.source === connection.target && edgeItem.sourceHandle === connection.targetHandle)
              || (edgeItem.target === connection.target && edgeItem.targetHandle === connection.targetHandle))),
      );
    },
    [edges],
  );

  const updateSelectedEdge = useCallback(
    (patch: Partial<Edge>) => {
      if (!selectedEdgeId) return;
      setEdges((current) =>
        current.map((edgeItem) =>
          edgeItem.id === selectedEdgeId ? { ...edgeItem, ...patch } : edgeItem,
        ),
      );
    },
    [selectedEdgeId, setEdges],
  );

  const updateEdgeJoints = useCallback(
    (edgeId: string, joints: EdgeBend[]) => {
      const validJoints = joints
        .filter((joint) => Number.isFinite(joint.x) && Number.isFinite(joint.y));
      setEdges((current) =>
        current.map((edgeItem) =>
          edgeItem.id === edgeId
            ? { ...edgeItem, data: { ...edgeItem.data, joints: validJoints } }
            : edgeItem,
        ),
      );
    },
    [setEdges],
  );

  const updateEdgeLabelPosition = useCallback(
    (edgeId: string, position?: EdgeBend) => {
      setEdges((current) =>
        current.map((edgeItem) => {
          if (edgeItem.id !== edgeId) return edgeItem;
          if (position) return { ...edgeItem, data: { ...edgeItem.data, labelPosition: position } };
          const { labelPosition: _labelPosition, ...remainingData } = edgeItem.data ?? {};
          return { ...edgeItem, data: remainingData };
        }),
      );
    },
    [setEdges],
  );

  const resetSelectedEdgeBend = () => {
    if (!selectedEdgeId) return;
    setEdges((current) =>
      current.map((edgeItem) => {
        if (edgeItem.id !== selectedEdgeId) return edgeItem;
        const { bend: _bend, joints: _joints, ...data } = edgeItem.data ?? {};
        return { ...edgeItem, data };
      }),
    );
  };

  const setEdgeStyle = (lineStyle: ConnectorLineStyle) => {
    if (!selectedEdge) return;
    updateSelectedEdge({
      animated: lineStyle === "dashed",
      data: { ...selectedEdge.data, lineStyle },
      style: {
        ...selectedEdge.style,
        strokeDasharray: lineStyle === "dashed" ? "7 6" : undefined,
      },
    });
  };

  const selectedEdgeOrientation: EdgeLabelOrientation =
    ((selectedEdge?.data as { labelOrientation?: EdgeLabelOrientation } | undefined)?.labelOrientation) ?? "auto";

  const [applyOrientationToAll, setApplyOrientationToAll] = useState(false);

  const setEdgeOrientation = (orientation: EdgeLabelOrientation) => {
    if (!selectedEdge) return;
    if (applyOrientationToAll) {
      setEdges((current) =>
        current.map((edgeItem) => ({
          ...edgeItem,
          data: {
            ...edgeItem.data,
            labelOrientation: orientation,
          },
        })),
      );
    } else {
      updateSelectedEdge({
        data: {
          ...selectedEdge.data,
          labelOrientation: orientation,
        },
      });
    }
  };

  const selectedEdgeThickness =
    typeof selectedEdge?.style?.strokeWidth === "number"
      ? selectedEdge.style.strokeWidth
      : typeof selectedEdge?.style?.strokeWidth === "string"
        ? Number.parseFloat(selectedEdge.style.strokeWidth) || 1.7
        : 1.7;

  const selectedEdgeColor =
    typeof selectedEdge?.style?.stroke === "string" && selectedEdge.style.stroke !== "#64748b"
      ? selectedEdge.style.stroke
      : "#000000";

  const setEdgeThickness = (thickness: number) => {
    if (!selectedEdge) return;
    const clamped = Math.max(0.5, Math.min(20, Math.round(thickness * 10) / 10));
    setDefaultEdgeStrokeWidth(clamped);
    if (applyThicknessToAll) {
      setEdges((current) =>
        current.map((edgeItem) => ({
          ...edgeItem,
          style: {
            ...edgeItem.style,
            strokeWidth: clamped,
          },
        })),
      );
    } else {
      updateSelectedEdge({
        style: {
          ...selectedEdge.style,
          strokeWidth: clamped,
        },
      });
    }
  };

  const setEdgeColor = (color: string) => {
    if (!selectedEdge) return;
    setDefaultEdgeColor(color);
    const nextMarker = selectedEdge.markerEnd
      ? typeof selectedEdge.markerEnd === "object"
        ? { ...selectedEdge.markerEnd, color }
        : selectedEdge.markerEnd
      : { type: MarkerType.ArrowClosed, color };

    if (applyColorToAll) {
      setEdges((current) =>
        current.map((edgeItem) => ({
          ...edgeItem,
          markerEnd: edgeItem.markerEnd
            ? typeof edgeItem.markerEnd === "object"
              ? { ...edgeItem.markerEnd, color }
              : edgeItem.markerEnd
            : { type: MarkerType.ArrowClosed, color },
          style: {
            ...edgeItem.style,
            stroke: color,
          },
        })),
      );
    } else {
      updateSelectedEdge({
        markerEnd: nextMarker,
        style: {
          ...selectedEdge.style,
          stroke: color,
        },
      });
    }
  };

  const removeSelectedEdge = () => {
    if (!selectedEdgeId) return;
    setEdges((current) => current.filter((edgeItem) => edgeItem.id !== selectedEdgeId));
    setSelectedEdgeId(null);
    setInspectorOpen(false);
  };

const persistPageIndex = (
    nextPages: DiagramPage[],
    nextActivePageId: string,
    nextTrashedPages: DiagramPage[] = trashedPages,
  ) => {
    setLocalStorageItem(
      pageIndexKey(workspaceId.current),
      JSON.stringify({
        pages: nextPages,
        trashedPages: nextTrashedPages,
        activePageId: nextActivePageId,
      }),
    );
  };

  const persistCurrentPage = () => {
    const cleanNodes = nodes.filter((n) => n.data.shape !== "comment").map((n) => {
      const { _animState, ...cleanData } = n.data;
      return { ...n, data: cleanData };
    });
    const wsId = workspaceId.current;
    setLocalStorageItem(pageStorageKey(wsId, activePageId), JSON.stringify({ nodes: cleanNodes, edges }));
    if (activePageId === "main" && wsId === "collie") {
      setLocalStorageItem(LEGACY_STORAGE_KEY, JSON.stringify({ nodes: cleanNodes, edges }));
    }
  };

  const syncWorkspaceToCloud = (nextPages: DiagramPage[], nextTrashedPages: DiagramPage[], nextActivePageId: string) => {
    if (isLocalRuntime()) return;
    const wsId = workspaceId.current;
    const allPages = [...nextPages, ...nextTrashedPages];
    const diagrams = Object.fromEntries(
      allPages.map((page) => {
        const stored = window.localStorage.getItem(pageStorageKey(wsId, page.id));
        return [page.id, stored ? JSON.parse(stored) : { nodes: [], edges: [] }];
      }),
    );
    let workspace = { name: "Collie", favorite: false };
    try {
      if (wsId !== "collie") {
        const extras = JSON.parse(window.localStorage.getItem(EXTRA_WORKSPACES_KEY) ?? "[]") as { id?: string; name?: string; favorite?: boolean }[];
        const match = extras.find((item) => item.id === wsId);
        if (match?.name) workspace = { name: match.name, favorite: Boolean(match.favorite) };
      } else {
        workspace = JSON.parse(window.localStorage.getItem(WORKSPACE_META_KEY) ?? JSON.stringify(workspace));
      }
    } catch { /* defaults are safe */ }
    void fetch(workspaceApiUrl(), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace, pages: nextPages, trashedPages: nextTrashedPages, activePageId: nextActivePageId, diagrams }),
    }).catch(() => undefined);
  };

  const persistAnimationData = () => {
    setLocalStorageItem(
      animationStorageKey(workspaceId.current, activePageId),
      JSON.stringify({ sequences: animationSequences, activeSequenceId, branchChoices: animationBranchChoices }),
    );
  };

  const loadHistory = (pageId: string) => {
    try {
      const stored = window.localStorage.getItem(historyStorageKey(workspaceId.current, pageId));
      const nextHistory = stored ? (JSON.parse(stored) as DiagramHistoryEntry[]) : [];
      setHistoryEntries(nextHistory);
      lastHistorySignatureRef.current = nextHistory[0]
        ? diagramSignature(nextHistory[0].nodes, nextHistory[0].edges)
        : "";
    } catch {
      setHistoryEntries([]);
      lastHistorySignatureRef.current = "";
    }
  };

  const loadPage = (pageId: string) => {
    const wsId = workspaceId.current;
    const storedComments = window.localStorage.getItem(commentsStorageKey(wsId, pageId));
    const nextComments = storedComments ? (JSON.parse(storedComments) as DiagramComment[]) : [];
    setComments(nextComments);
    const stored =
      window.localStorage.getItem(pageStorageKey(wsId, pageId)) ??
      (pageId === "main" && wsId === "collie" ? window.localStorage.getItem(LEGACY_STORAGE_KEY) : null);
    const emptyForNonCollie = () => wsId !== "collie" && pageId === "main";
    if (!stored) {
      if (emptyForNonCollie()) {
        setNodes(commentMarkers(nextComments));
        setEdges([]);
      } else {
        setNodes([...(pageId === "main" ? initialNodes : pageId === "user-flow" ? userFlowNodes : []), ...commentMarkers(nextComments)]);
        setEdges(pageId === "main" ? initialEdges : pageId === "user-flow" ? userFlowEdges : []);
      }
      return;
    }
    try {
      const parsed = JSON.parse(stored) as { nodes?: ArchitectureNode[]; edges?: Edge[] };
      setNodes(synchronizeLegendKey([...replaceLegacyServiceLogos(parsed.nodes ?? []), ...commentMarkers(nextComments)]));
      setEdges(normalizeEdgeStyles(parsed.edges ?? []));
    } catch {
      if (emptyForNonCollie()) {
        setNodes(commentMarkers(nextComments));
        setEdges([]);
      } else {
        setNodes([...(pageId === "main" ? initialNodes : pageId === "user-flow" ? userFlowNodes : []), ...commentMarkers(nextComments)]);
        setEdges(pageId === "main" ? initialEdges : pageId === "user-flow" ? userFlowEdges : []);
      }
    }
  };

  const switchPage = (pageId: string) => {
    if (pageId === activePageId) {
      setPagesOpen(false);
      return;
    }
    persistCurrentPage();
    persistPageIndex(pages, pageId);
    historyReadyRef.current = false;
    setActivePageId(pageId);
    loadPage(pageId);
    loadHistory(pageId);
    setSelectedId(null);
    setSelectedEdgeId(null);
    setAnimationOpen(false);
    if (animationMode === "presentation") stopPlayback();
    else clearAnimationEffects();
    setInspectorOpen(false);
    setPagesOpen(false);
    setHistoryOpen(false);
    window.setTimeout(() => {
      historyReadyRef.current = true;
    }, 0);
    window.setTimeout(() => fitView({ padding: 0.12, duration: 450 }), 40);
  };

  const addPage = () => {
    persistCurrentPage();
    const page: DiagramPage = {
      id: `page-${Date.now()}`,
      name: `Architecture page ${pages.length + 1}`,
    };
    const nextPages = [...pages, page];
    setLocalStorageItem(pageStorageKey(workspaceId.current, page.id), JSON.stringify({ nodes: [], edges: [] }));
    persistPageIndex(nextPages, page.id);
    setPages(nextPages);
    setActivePageId(page.id);
    setHistoryEntries([]);
    lastHistorySignatureRef.current = "";
    setNodes([]);
    setEdges([]);
    setSelectedId(null);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
  };

  const renamePage = (pageId: string, name: string) => {
    const nextPages = pages.map((page) => (page.id === pageId ? { ...page, name } : page));
    setPages(nextPages);
    persistPageIndex(nextPages, activePageId);
  };

  const requestPageDeletion = (page: DiagramPage, mode: DeleteIntent["mode"]) => {
    setDeleteConfirmation("");
    setDeleteIntent({ page, mode });
  };

  const movePageToTrash = (page: DiagramPage) => {
    persistCurrentPage();
    let nextPages = pages.filter((item) => item.id !== page.id);
    let nextActive = activePageId;
    const nextTrashedPages = [
      { ...page, deletedAt: new Date().toISOString() },
      ...trashedPages.filter((item) => item.id !== page.id),
    ];

    if (nextPages.length === 0) {
      const replacement: DiagramPage = {
        id: `page-${Date.now()}`,
        name: "Main architecture",
      };
      nextPages = [replacement];
      nextActive = replacement.id;
      setLocalStorageItem(
        pageStorageKey(workspaceId.current, replacement.id),
        JSON.stringify({ nodes: [], edges: [] }),
      );
    } else if (page.id === activePageId) {
      nextActive = nextPages[0].id;
    }

    setPages(nextPages);
    setTrashedPages(nextTrashedPages);
    setActivePageId(nextActive);
    persistPageIndex(nextPages, nextActive, nextTrashedPages);
    if (page.id === activePageId) loadPage(nextActive);
    setSelectedId(null);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
  };

  const restorePage = (page: DiagramPage) => {
    const restoredPage = { id: page.id, name: page.name };
    const nextPages = [...pages, restoredPage];
    const nextTrashedPages = trashedPages.filter((item) => item.id !== page.id);
    setPages(nextPages);
    setTrashedPages(nextTrashedPages);
    persistPageIndex(nextPages, activePageId, nextTrashedPages);
  };

  const permanentlyDeletePage = (page: DiagramPage) => {
    const nextTrashedPages = trashedPages.filter((item) => item.id !== page.id);
    window.localStorage.removeItem(pageStorageKey(workspaceId.current, page.id));
    window.localStorage.removeItem(historyStorageKey(workspaceId.current, page.id));
    setTrashedPages(nextTrashedPages);
    persistPageIndex(pages, activePageId, nextTrashedPages);
  };

  const confirmPageDeletion = () => {
    if (!deleteIntent) return;
    const expectedName = deleteIntent.page.name.trim() || "Untitled page";
    if (deleteConfirmation !== expectedName) return;
    if (deleteIntent.mode === "trash") movePageToTrash(deleteIntent.page);
    else permanentlyDeletePage(deleteIntent.page);
    setDeleteIntent(null);
    setDeleteConfirmation("");
  };

  const activeSequence = animationSequences.find((s) => s.id === activeSequenceId) ?? null;

  const clearAnimationEffects = useCallback(() => {
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationTimerRef.current = null;
    animationFrameRef.current = null;
    setAnimationPlaying(false);
    setAnimationPaused(false);
    setAnimActiveIds(new Set());
    setAnimCompletedIds(new Set());
    setCurrentStepIndex(-1);
    customFlowStartNodeRef.current = null;
  }, []);

  const createSequence = () => {
    const newSeq: AnimationSequence = {
      id: `anim-${Date.now()}`,
      name: `Sequence ${animationSequences.length + 1}`,
      loop: false,
      playbackSpeed: 1,
      steps: [],
    };
    const next = [...animationSequences, newSeq];
    setAnimationSequences(next);
    setActiveSequenceId(newSeq.id);
    clearAnimationEffects();
    window.setTimeout(persistAnimationData, 0);
  };

  const decisionNodesWithBranches = nodes.filter(
    (node) =>
      node.data.shape === "decision" &&
      edges.filter((edgeItem) => edgeItem.source === node.id).length > 1,
  );

  const buildGuidedSequence = () => {
    const start = nodes.find((node) => node.id === "start") ?? nodes.find(
      (node) => !edges.some((edgeItem) => edgeItem.target === node.id),
    );
    if (!start) return;

    const steps: AnimationStep[] = [];
    const visited = new Set([start.id]);
    let currentId = start.id;
    for (let index = 0; index < 80; index += 1) {
      const outgoing = edges.filter((edgeItem) => edgeItem.source === currentId);
      if (!outgoing.length) break;
      const chosenEdgeId = animationBranchChoices[currentId];
      const nextEdge = outgoing.find((edgeItem) => edgeItem.id === chosenEdgeId) ?? outgoing[0];
      if (visited.has(nextEdge.target)) break;
      steps.push({
        id: `step-${Date.now()}-${index}`,
        elementIds: [nextEdge.id, nextEdge.target],
        duration: 900,
        delayAfter: 0,
      });
      visited.add(nextEdge.target);
      currentId = nextEdge.target;
    }

    const sequence: AnimationSequence = {
      id: `anim-${Date.now()}`,
      name: `Guided flow ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`,
      loop: false,
      playbackSpeed: 1,
      steps,
    };
    setAnimationSequences((previous) => [...previous, sequence]);
    setActiveSequenceId(sequence.id);
    clearAnimationEffects();
    window.setTimeout(persistAnimationData, 0);
  };

  const duplicateSequence = (seqId: string) => {
    const seq = animationSequences.find((s) => s.id === seqId);
    if (!seq) return;
    const copy: AnimationSequence = {
      ...JSON.parse(JSON.stringify(seq)),
      id: `anim-${Date.now()}`,
      name: `${seq.name} (copy)`,
    };
    setAnimationSequences((prev) => [...prev, copy]);
    window.setTimeout(persistAnimationData, 0);
  };

  const renameSequence = (seqId: string, name: string) => {
    setAnimationSequences((prev) => prev.map((s) => (s.id === seqId ? { ...s, name } : s)));
  };

  const deleteSequence = (seqId: string) => {
    clearAnimationEffects();
    setAnimationSequences((prev) => {
      const next = prev.filter((s) => s.id !== seqId);
      if (activeSequenceId === seqId) {
        setActiveSequenceId(next.length > 0 ? next[next.length - 1].id : null);
      }
      return next;
    });
    window.setTimeout(persistAnimationData, 0);
  };

  const addStep = (elementIds: string[]) => {
    if (!activeSequence) return;
    const newStep: AnimationStep = {
      id: `step-${Date.now()}`,
      elementIds,
      duration: 1200,
      delayAfter: 300,
    };
    setAnimationSequences((prev) =>
      prev.map((s) =>
        s.id === activeSequenceId ? { ...s, steps: [...s.steps, newStep] } : s,
      ),
    );
    window.setTimeout(persistAnimationData, 0);
  };

  const removeStep = (stepId: string) => {
    setAnimationSequences((prev) =>
      prev.map((s) =>
        s.id === activeSequenceId
          ? { ...s, steps: s.steps.filter((st) => st.id !== stepId) }
          : s,
      ),
    );
    window.setTimeout(persistAnimationData, 0);
  };

  const duplicateStep = (stepId: string) => {
    if (!activeSequence) return;
    const idx = activeSequence.steps.findIndex((st) => st.id === stepId);
    if (idx === -1) return;
    const copy: AnimationStep = {
      ...JSON.parse(JSON.stringify(activeSequence.steps[idx])),
      id: `step-${Date.now()}`,
    };
    setAnimationSequences((prev) =>
      prev.map((s) =>
        s.id === activeSequenceId
          ? { ...s, steps: [...s.steps.slice(0, idx + 1), copy, ...s.steps.slice(idx + 1)] }
          : s,
      ),
    );
    window.setTimeout(persistAnimationData, 0);
  };

  const moveStep = (stepId: string, direction: -1 | 1) => {
    if (!activeSequence) return;
    const idx = activeSequence.steps.findIndex((st) => st.id === stepId);
    if (idx === -1) return;
    const target = idx + direction;
    if (target < 0 || target >= activeSequence.steps.length) return;
    const steps = [...activeSequence.steps];
    [steps[idx], steps[target]] = [steps[target], steps[idx]];
    setAnimationSequences((prev) =>
      prev.map((s) => (s.id === activeSequenceId ? { ...s, steps } : s)),
    );
    window.setTimeout(persistAnimationData, 0);
  };

  const updateStep = (stepId: string, patch: Partial<AnimationStep>) => {
    setAnimationSequences((prev) =>
      prev.map((s) =>
        s.id === activeSequenceId
          ? { ...s, steps: s.steps.map((st) => (st.id === stepId ? { ...st, ...patch } : st)) }
          : s,
      ),
    );
  };

  const toggleLoop = () => {
    if (!activeSequence) return;
    setAnimationSequences((prev) =>
      prev.map((s) =>
        s.id === activeSequenceId ? { ...s, loop: !s.loop } : s,
      ),
    );
  };

  const setPlaybackSpeed = (speed: number) => {
    if (!activeSequence) return;
    setAnimationSequences((prev) =>
      prev.map((s) => (s.id === activeSequenceId ? { ...s, playbackSpeed: speed } : s)),
    );
  };

  const playStep = useCallback((stepIndex: number) => {
    if (!activeSequence || stepIndex < 0 || stepIndex >= activeSequence.steps.length) {
      clearAnimationEffects();
      return;
    }
    const step = activeSequence.steps[stepIndex];
    const speed = activeSequence.playbackSpeed || 1;
    const effectiveDuration = step.duration / speed;

    setCurrentStepIndex(stepIndex);
    setAnimationPlaying(true);
    const edgeIds = step.elementIds.filter((id) => edges.some((e) => e.id === id));
    // The pulse reaches the destination before it circles that component.
    // This makes each connection feel like one route instead of independently
    // reloading at every line.
    const destinationNodeIds = Array.from(new Set([
      ...step.elementIds.filter((id) => nodes.some((node) => node.id === id)),
      ...edges.filter((edge) => edgeIds.includes(edge.id)).map((edge) => edge.target),
    ]));
    setAnimActiveIds(new Set(edgeIds));
    if (edgeIds.length > 0) {
      setEdges((prev) =>
        prev.map((e) =>
          edgeIds.includes(e.id)
            ? {
                ...e,
                className: `${removeAnimationEdgeClasses(e.className)} anim-edge-active`.trim(),
                type: "flowing",
                data: { ...e.data, _flowDuration: effectiveDuration },
                animated: false,
                style: {
                  ...e.style,
                  stroke: typeof e.style?.stroke === "string" && e.style.stroke !== "#64748b" ? e.style.stroke : "#000000",
                  strokeWidth: e.style?.strokeWidth ?? 1.7,
                  strokeDasharray: undefined,
                },
              }
            : e,
        ),
      );
    }

    const advance = () => {
      const nextStep = activeSequence.steps[stepIndex + 1];
      const nextStepHasConnector = nextStep?.elementIds.some((id) => edges.some((edge) => edge.id === id));
      const delay = edgeIds.length > 0 && nextStepHasConnector
        ? 0
        : (step.delayAfter || 0) / speed;
      animationTimerRef.current = setTimeout(() => {
        const nextIndex = stepIndex + 1;
        if (nextIndex < activeSequence.steps.length) {
          playStep(nextIndex);
        } else if (activeSequence.loop) {
          setAnimCompletedIds(new Set());
          setCurrentStepIndex(-1);
          playStep(0);
        } else {
          clearAnimationEffects();
        }
      }, delay);
    };

    const circleDestination = () => {
      if (!destinationNodeIds.length) {
        setAnimActiveIds(new Set());
        advance();
        return;
      }
      setAnimActiveIds(new Set(destinationNodeIds));
      const circleDuration = Math.min(450, Math.max(260, effectiveDuration * 0.32));
      animationTimerRef.current = setTimeout(() => {
        setAnimCompletedIds((prev) => {
          const next = new Set(prev);
          destinationNodeIds.forEach((id) => next.add(id));
          return next;
        });
        setAnimActiveIds(new Set());
        advance();
      }, circleDuration);
    };

    const finishConnector = () => {
      setAnimCompletedIds((prev) => {
        const next = new Set(prev);
        edgeIds.forEach((id) => next.add(id));
        return next;
      });
      setAnimActiveIds(new Set());

      const edgeIdsCompleted = step.elementIds.filter((id) => edges.some((e) => e.id === id));
      if (edgeIdsCompleted.length > 0) {
        setEdges((prev) =>
          prev.map((e) =>
            edgeIdsCompleted.includes(e.id)
              ? {
                  ...e,
                  className: `${removeAnimationEdgeClasses(e.className)} anim-edge-completed`.trim(),
                  type: "flowing",
                  data: { ...e.data, _flowDuration: undefined },
                  animated: false,
                  style: { ...e.style, stroke: "#94a3b8", strokeWidth: 1.7, strokeDasharray: undefined },
                }
              : e,
          ),
        );
      }
      circleDestination();
    };

    animationTimerRef.current = setTimeout(finishConnector, edgeIds.length ? effectiveDuration : 0);
  }, [activeSequence, edges, nodes, setEdges, clearAnimationEffects]);

  const startPlayback = useCallback(() => {
    if (!activeSequence || activeSequence.steps.length === 0) return;
    setAnimationMode("presentation");
    setCurrentStepIndex(-1);
    setAnimActiveIds(new Set());
    setAnimCompletedIds(new Set());
    setAnimationPlaying(true);
    playStep(0);
  }, [activeSequence, playStep]);

  const pausePlayback = () => {
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    setAnimationPaused(true);
    setAnimationPlaying(false);
  };

  const resumePlayback = useCallback(() => {
    if (!animationPaused || currentStepIndex < 0) return;
    setAnimationPaused(false);
    // Restart the current route segment so a paused SVG/CSS animation cannot
    // resume out of sync with its destination-circling effect.
    playStep(currentStepIndex);
  }, [animationPaused, currentStepIndex, playStep]);

  const goToStep = (stepIndex: number) => {
    if (!activeSequence || stepIndex < 0 || stepIndex >= activeSequence.steps.length) return;
    clearAnimationEffects();
    setAnimCompletedIds(new Set());
    if (stepIndex > 0) {
      const completed = new Set<string>();
      for (let i = 0; i < stepIndex; i++) {
        activeSequence.steps[i].elementIds
          .filter((id) => edges.some((edge) => edge.id === id))
          .forEach((id) => completed.add(id));
      }
      setAnimCompletedIds(completed);
    }
    setCurrentStepIndex(stepIndex);
  };

  const previousStep = () => {
    if (!activeSequence) return;
    const prev = Math.max(0, currentStepIndex - 1);
    clearAnimationEffects();
    goToStep(prev);
  };

  const nextStep = useCallback(() => {
    if (!activeSequence) return;
    const nxt = Math.min(activeSequence.steps.length - 1, currentStepIndex + 1);
    clearAnimationEffects();
    goToStep(nxt);
  }, [activeSequence, currentStepIndex, clearAnimationEffects]);

  const stopPlayback = useCallback(() => {
    clearAnimationEffects();
    setAnimationMode("editing");
    setEdges((prev) =>
      prev.map((e) => ({
        ...e,
        className: removeAnimationEdgeClasses(e.className),
        type: "flowing",
        data: { ...e.data, _flowDuration: undefined },
        animated: false,
        style: { ...e.style, stroke: typeof e.style?.stroke === "string" && e.style.stroke !== "#64748b" ? e.style.stroke : "#000000", strokeWidth: e.style?.strokeWidth ?? 1.7, strokeDasharray: undefined },
      })),
    );
  }, [clearAnimationEffects, setEdges]);

  const exitPresentationMode = useCallback(() => {
    stopPlayback();
  }, [stopPlayback]);

  useEffect(() => {
    if (animationMode !== "presentation") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") exitPresentationMode();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [animationMode, exitPresentationMode]);

  useEffect(() => {
    return () => {
      if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const startDrawPresentation = async () => {
    if (animationMode === "presentation") stopPlayback();
    setSelectedId(null);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
    setPagesOpen(false);
    setHistoryOpen(false);
    setCreatorOpen(false);
    setLegendCreatorOpen(false);
    setTextOpen(false);
    setAnimationOpen(false);
    setDrawToolboxOpen(false);
    setPresentationInteraction("draw");
    setCommentPlacementMode(false);
    setDrawPresentationOpen(true);
    try {
      await architectureShellRef.current?.requestFullscreen?.();
    } catch {
      // The CSS presentation layout still provides a focused canvas when the
      // browser or embedding host does not grant the fullscreen request.
    }
    window.setTimeout(() => fitView({ padding: .08, duration: 350 }), 80);
  };

  const finishDrawPresentation = async (keepAnnotations: boolean) => {
    if (!keepAnnotations) setAnnotationStrokes([]);
    activeAnnotationStrokeRef.current = null;
    setStopPresentationConfirm(false);
    setDrawToolboxOpen(false);
    setCommentPlacementMode(false);
    setDrawPresentationOpen(false);
    if (document.fullscreenElement) {
      try { await document.exitFullscreen(); } catch { /* The browser may already be exiting fullscreen. */ }
    }
    window.setTimeout(() => fitView({ padding: .08, duration: 300 }), 80);
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      if (drawPresentationOpen && !document.fullscreenElement && !stopPresentationConfirm) {
        setDrawPresentationOpen(false);
        setDrawToolboxOpen(false);
        setCommentPlacementMode(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [drawPresentationOpen, stopPresentationConfirm]);

  const annotationPoint = (event: ReactPointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / Math.max(1, rect.width) * 1000,
      y: (event.clientY - rect.top) / Math.max(1, rect.height) * 1000,
    };
  };

  const eraseAnnotationAt = (point: { x: number; y: number }) => {
    const threshold = Math.max(8, eraserThickness * 1.8);
    setAnnotationStrokes((current) => current.filter((stroke) => {
      for (let index = 1; index < stroke.points.length; index += 1) {
        const a = stroke.points[index - 1];
        const b = stroke.points[index];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const lengthSquared = dx * dx + dy * dy;
        const amount = lengthSquared ? Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared)) : 0;
        if (Math.hypot(point.x - (a.x + dx * amount), point.y - (a.y + dy * amount)) <= threshold) return false;
      }
      return true;
    }));
  };

  const startAnnotationStroke = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawPresentationOpen || presentationInteraction !== "draw") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = annotationPoint(event);
    if (annotationTool === "eraser") {
      eraseAnnotationAt(point);
      activeAnnotationStrokeRef.current = "eraser";
      return;
    }
    const id = `annotation-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const config = annotationConfig[annotationTool];
    activeAnnotationStrokeRef.current = id;
    setAnnotationStrokes((current) => [...current, {
      id,
      tool: annotationTool,
      points: [point],
      color: config.color,
      thickness: config.thickness,
      opacity: config.opacity,
    }]);
  };

  const continueAnnotationStroke = (event: ReactPointerEvent<SVGSVGElement>) => {
    const activeId = activeAnnotationStrokeRef.current;
    if (!activeId) return;
    const point = annotationPoint(event);
    if (activeId === "eraser") {
      eraseAnnotationAt(point);
      return;
    }
    setAnnotationStrokes((current) => current.map((stroke) =>
      stroke.id === activeId ? { ...stroke, points: [...stroke.points, point] } : stroke,
    ));
  };

  const stopAnnotationStroke = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    activeAnnotationStrokeRef.current = null;
  };

  const tryAddElementToSequence = useCallback((elementId: string) => {
    if (!activeSequence || animationMode !== "editing") return;
    const lastStep = activeSequence.steps[activeSequence.steps.length - 1];
    if (lastStep && lastStep.elementIds.length < 2 && !lastStep.elementIds.includes(elementId)) {
      updateStep(lastStep.id, { elementIds: [...lastStep.elementIds, elementId] });
    } else {
      addStep([elementId]);
    }
  }, [activeSequence, animationMode]);

  const addCustomFlowNode = useCallback((nodeId: string) => {
    if (!activeSequence || animationMode !== "editing") return;
    const previousNodeId = customFlowStartNodeRef.current;
    if (!previousNodeId) {
      customFlowStartNodeRef.current = nodeId;
      setSelectedId(nodeId);
      setSelectedEdgeId(null);
      return;
    }

    const connector = edges.find(
      (edge) => edge.source === previousNodeId && edge.target === nodeId,
    );
    customFlowStartNodeRef.current = nodeId;
    if (connector) addStep([connector.id]);
  }, [activeSequence, animationMode, edges]);

  const saveDiagram = () => {
    persistCurrentPage();
    persistPageIndex(pages, activePageId, trashedPages);
    if (cloudHydratedRef.current) {
      syncWorkspaceToCloud(pages, trashedPages, activePageId);
    }
    persistAnimationData();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  };

  useEffect(() => {
    if (!historyReadyRef.current) return;
    // Selection, panning and viewport changes are not diagram edits.  Do not
    // flash the save state or write a version unless the actual diagram differs.
    const signature = diagramSignature(nodes, edges);
    if (signature === lastHistorySignatureRef.current) return;

    setAutoSaveState("saving");
    const autoSaveTimer = window.setTimeout(() => {
      const cleanDiagram = JSON.parse(signature) as {
        nodes: ArchitectureNode[];
        edges: Edge[];
      };
      setLocalStorageItem(
        pageStorageKey(workspaceId.current, activePageId),
        JSON.stringify(cleanDiagram),
      );
      if (activePageId === "main" && workspaceId.current === "collie") {
        setLocalStorageItem(LEGACY_STORAGE_KEY, JSON.stringify(cleanDiagram));
      }
      setLocalStorageItem(
        pageIndexKey(workspaceId.current),
        JSON.stringify({ pages, trashedPages, activePageId }),
      );
      if (cloudHydratedRef.current) {
        syncWorkspaceToCloud(pages, trashedPages, activePageId);
      }

      if (signature !== lastHistorySignatureRef.current) {
        const entry: DiagramHistoryEntry = {
          id: `history-${Date.now()}`,
          timestamp: new Date().toISOString(),
          summary: describeDiagramChange(historyEntries[0], cleanDiagram.nodes, cleanDiagram.edges),
          nodes: cleanDiagram.nodes,
          edges: cleanDiagram.edges,
        };
        const nextHistory = retainHistory([entry, ...historyEntries]);
        setHistoryEntries(nextHistory);
        setLocalStorageItem(historyStorageKey(workspaceId.current, activePageId), JSON.stringify(nextHistory));
        lastHistorySignatureRef.current = signature;
      }
      setAutoSaveState("saved");
    }, 900);

    return () => window.clearTimeout(autoSaveTimer);
  }, [activePageId, edges, historyEntries, nodes, pages, trashedPages]);

  const restoreHistoryEntry = (entry: DiagramHistoryEntry) => {
    const currentSignature = diagramSignature(nodes, edges);
    const currentDiagram = JSON.parse(currentSignature) as {
      nodes: ArchitectureNode[];
      edges: Edge[];
    };
    const recoveryEntry: DiagramHistoryEntry = {
      id: `history-${Date.now()}-recovery`,
      timestamp: new Date().toISOString(),
      summary: "Before restoring an earlier version",
      nodes: currentDiagram.nodes,
      edges: currentDiagram.edges,
    };
    const restoredEntry: DiagramHistoryEntry = {
      ...entry,
      id: `history-${Date.now()}-restored`,
      timestamp: new Date().toISOString(),
      summary: `Restored version from ${new Date(entry.timestamp).toLocaleString()}`,
    };
    const nextHistory = retainHistory([restoredEntry, recoveryEntry, ...historyEntries]);
    historyReadyRef.current = false;
    setNodes(synchronizeLegendKey(entry.nodes));
    setEdges(entry.edges);
    setHistoryEntries(nextHistory);
    lastHistorySignatureRef.current = diagramSignature(entry.nodes, entry.edges);
    setLocalStorageItem(
      pageStorageKey(workspaceId.current, activePageId),
      JSON.stringify({ nodes: entry.nodes, edges: entry.edges }),
    );
    setLocalStorageItem(historyStorageKey(workspaceId.current, activePageId), JSON.stringify(nextHistory));
    if (activePageId === "main") {
      setLocalStorageItem(
        LEGACY_STORAGE_KEY,
        JSON.stringify({ nodes: entry.nodes, edges: entry.edges }),
      );
    }
    setSelectedId(null);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
    window.setTimeout(() => {
      historyReadyRef.current = true;
      fitView({ padding: 0.12, duration: 450 });
    }, 40);
  };

  const exportPng = async () => {
    if (exporting || nodes.length === 0) return;
    const viewport = document.querySelector<HTMLElement>(".react-flow__viewport");
    if (!viewport) return;

    setExporting(true);
    setExportNotice("Preparing a high-resolution smart crop…");
    setSelectedId(null);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
    setNodes((current) => current.map((node) => ({ ...node, selected: false })));
    setEdges((current) => current.map((edgeItem) => ({ ...edgeItem, selected: false })));
    viewport.classList.add("png-export-snapshot");

    try {
      await document.fonts.ready;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );

      prepareExportSafeSvgPaint(viewport);
      const bounds = getNodesBounds(nodes);
      const padding = 180;
      const cropWidth = Math.ceil(bounds.width + padding * 2);
      const cropHeight = Math.ceil(bounds.height + padding * 2);
      const isPortrait = cropHeight > cropWidth;
      const exportWidth = isPortrait ? 2160 : 3840;
      const exportHeight = isPortrait ? 3840 : 2160;
      const exportMargin = 72;
      const renderScale = Math.min(
        (exportWidth - exportMargin * 2) / cropWidth,
        (exportHeight - exportMargin * 2) / cropHeight,
      );
      const translateX = (exportWidth - cropWidth * renderScale) / 2 + (padding - bounds.x) * renderScale;
      const translateY = (exportHeight - cropHeight * renderScale) / 2 + (padding - bounds.y) * renderScale;

      const dataUrl = await toPng(viewport, {
        backgroundColor: "#ffffff",
        cacheBust: true,
        pixelRatio: 1,
        fontEmbedCSS: EMBEDDED_FONTS_CSS,
        width: exportWidth,
        height: exportHeight,
        style: {
          width: `${exportWidth}px`,
          height: `${exportHeight}px`,
          transformOrigin: "top left",
          transform: `translate(${translateX}px, ${translateY}px) scale(${renderScale})`,
          fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
        },
        filter: isExportSafeDomNode,
      });

      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.download = `collieai-system-architecture-${stamp}.png`;
      link.href = dataUrl;
      link.click();
      setExportNotice(
        `Exported true 4K ${exportWidth.toLocaleString()} × ${exportHeight.toLocaleString()} PNG`,
      );
    } catch {
      setExportNotice("PNG export could not finish. Try closing other large tabs and export again.");
    } finally {
      restoreExportSafeFishbonePaint(viewport);
      viewport.classList.remove("png-export-snapshot");
      setExporting(false);
      window.setTimeout(() => setExportNotice(null), 5200);
    }
  };

  const setDocsViewportStyles = (viewport: HTMLElement) => {
    // The simplified document export has no typography mode. Keep the live
    // canvas typography and connector labels untouched; only visibility
    // classes are applied when the user explicitly hides text.
    viewport.classList.add("docs-export-snapshot");
    viewport.style.setProperty("--edge-label-bg", "#ffffff");
    viewport.style.setProperty("--font-geist-sans", "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif");
    viewport.style.setProperty("--font-geist-mono", "'Geist Mono', monospace");
    viewport.style.fontFamily = "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
    if (!docsShowTitles) viewport.classList.add("docs-hide-titles");
    if (!docsShowDescriptions) viewport.classList.add("docs-hide-descriptions");
  };

  const prepareExportEdgeLabelStyles = (viewport: HTMLElement, scale: number) => {
    viewport.querySelectorAll<SVGTextElement>(".react-flow__edge-text").forEach((label) => {
      // React Flow owns this inline size. Preserve it before pinning the
      // export value; removing it afterwards makes labels fall back to the
      // browser's smaller SVG default until React happens to rerender them.
      if (!("exportOriginalFontSize" in label.dataset)) {
        label.dataset.exportOriginalFontSize = label.style.fontSize;
      }
      const existingSize = Number.parseFloat(getComputedStyle(label).fontSize);
      const baseSize = Number.isFinite(existingSize) ? existingSize : 12;
      label.dataset.exportBaseFontSize ??= String(baseSize);
      const preservedSize = Number.parseFloat(label.dataset.exportBaseFontSize);
      label.style.fontSize = `${(Number.isFinite(preservedSize) ? preservedSize : baseSize) * scale}px`;
    });
  };

  const clearDocsViewportStyles = (viewport: HTMLElement) => {
    restoreExportSafeFishbonePaint(viewport);
    viewport.classList.remove(
      "document-export-mode",
      "docs-custom-export",
      "docs-export-snapshot",
      "docs-hide-titles",
      "docs-hide-descriptions",
    );
    viewport.style.removeProperty("--docs-title-scale");
    viewport.style.removeProperty("--docs-description-scale");
    viewport.style.removeProperty("--edge-label-cutout");
    viewport.style.removeProperty("--edge-label-bg");
    viewport.style.removeProperty("--font-geist-sans");
    viewport.style.removeProperty("--font-geist-mono");
    viewport.style.fontFamily = "";
    viewport.querySelectorAll<SVGTextElement>(".react-flow__edge-text").forEach((label) => {
      if ("exportOriginalFontSize" in label.dataset) {
        label.style.fontSize = label.dataset.exportOriginalFontSize ?? "";
        delete label.dataset.exportOriginalFontSize;
      }
      delete label.dataset.exportBaseFontSize;
    });
  };

  const rememberExportSafeFishbonePaint = (element: SVGElement) => {
    if ("exportOriginalStyle" in element.dataset) return;
    element.dataset.exportOriginalStyle = element.getAttribute("style") ?? "__none__";
    element.dataset.exportOriginalPaint = JSON.stringify({
      fill: element.getAttribute("fill"),
      stroke: element.getAttribute("stroke"),
      strokeWidth: element.getAttribute("stroke-width"),
      strokeLinecap: element.getAttribute("stroke-linecap"),
      strokeLinejoin: element.getAttribute("stroke-linejoin"),
      strokeDasharray: element.getAttribute("stroke-dasharray"),
      vectorEffect: element.getAttribute("vector-effect"),
    });
  };

  const restoreExportSafeFishbonePaint = (viewport: HTMLElement) => {
    viewport.querySelectorAll<HTMLElement | SVGElement>("[data-export-original-style]").forEach((element) => {
      const originalStyle = element.dataset.exportOriginalStyle;
      if (originalStyle === "__none__") element.removeAttribute("style");
      else if (originalStyle !== undefined) element.setAttribute("style", originalStyle);
      if (element.dataset.exportOriginalPaint) {
        const originalPaint = JSON.parse(element.dataset.exportOriginalPaint) as Record<string, string | null>;
        ([
          ["fill", originalPaint.fill],
          ["stroke", originalPaint.stroke],
          ["stroke-width", originalPaint.strokeWidth],
          ["stroke-linecap", originalPaint.strokeLinecap],
          ["stroke-linejoin", originalPaint.strokeLinejoin],
          ["stroke-dasharray", originalPaint.strokeDasharray],
          ["vector-effect", originalPaint.vectorEffect],
        ] as Array<[string, string | null | undefined]>).forEach(([attribute, value]) => {
          if (value === null || value === undefined) element.removeAttribute(attribute);
          else element.setAttribute(attribute, value);
        });
      }
      delete element.dataset.exportOriginalStyle;
      delete element.dataset.exportOriginalPaint;
    });
  };

  const prepareExportSafeSvgPaint = (viewport: HTMLElement) => {
    // html-to-image renders the cloned DOM inside a new SVG document. Some
    // browsers lose the React Flow stylesheet's `fill: none` during that
    // conversion and implicitly close open polylines with a black fill. Pin
    // connector paint inline so preview and downloaded PNGs stay line-only.
    viewport.querySelectorAll<SVGPathElement>(
      ".edge-visible-path, .connector-water-pulse",
    ).forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      path.setAttribute("fill", "none");
      path.style.setProperty("fill", "none", "important");
      path.style.setProperty("stroke-linecap", "round");
      path.style.setProperty("stroke-linejoin", "round");
    });
    viewport.querySelectorAll<SVGPathElement>(
      ".edge-label-measure-path, .react-flow__edge-interaction",
    ).forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "none");
      path.setAttribute("stroke-width", "0");
      path.setAttribute("display", "none");
      path.style.setProperty("display", "none", "important");
      path.style.setProperty("fill", "none", "important");
      path.style.setProperty("stroke", "none", "important");
      path.style.setProperty("stroke-width", "0", "important");
      path.style.setProperty("opacity", "0", "important");
    });
    viewport.querySelectorAll<SVGPathElement>(".edge-visible-path").forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const computed = getComputedStyle(path);
      const stroke = computed.stroke && computed.stroke !== "none" && computed.stroke !== "rgb(100, 116, 139)" && computed.stroke !== "#64748b" ? computed.stroke : "#000000";
      const strokeWidth = Number.parseFloat(computed.strokeWidth);
      const widthVal = Number.isFinite(strokeWidth) ? strokeWidth : 1.7;
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", String(widthVal));
      path.style.setProperty("stroke", stroke);
      path.style.setProperty("stroke-width", `${widthVal}px`);
    });
    viewport.querySelectorAll<SVGElement>("marker path, marker polyline, marker circle, marker polygon").forEach((markerElem) => {
      rememberExportSafeFishbonePaint(markerElem);
      const computed = getComputedStyle(markerElem);
      const fill = computed.fill && computed.fill !== "none" && computed.fill !== "rgb(100, 116, 139)" && computed.fill !== "#64748b" ? computed.fill : "#000000";
      const stroke = computed.stroke && computed.stroke !== "none" && computed.stroke !== "rgb(100, 116, 139)" && computed.stroke !== "#64748b" ? computed.stroke : "#000000";
      markerElem.setAttribute("fill", fill);
      markerElem.setAttribute("stroke", stroke);
      markerElem.style.setProperty("fill", fill);
      markerElem.style.setProperty("stroke", stroke);
    });
    viewport.querySelectorAll<SVGElement>(".cardinality-marker *, .erd-cardinality-marker, .erd-cardinality-marker *").forEach((elem) => {
      rememberExportSafeFishbonePaint(elem);
      const computed = getComputedStyle(elem);
      const stroke = computed.stroke && computed.stroke !== "none" ? computed.stroke : "#000000";
      elem.setAttribute("stroke", stroke);
      elem.style.setProperty("stroke", stroke);
    });
    viewport.querySelectorAll<SVGPathElement>(".decision-art path").forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const customStroke = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-outline")
        : "";
      const customFill = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-fill")
        : "";
      const customDash = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-dasharray")
        : "";
      const computed = getComputedStyle(path);
      const nodeColor = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      const stroke = customStroke || (computed.stroke && computed.stroke !== "none" ? computed.stroke : (nodeColor || "#0ea5c6"));
      const fill = customFill || (computed.fill && computed.fill !== "none" ? computed.fill : "#ffffff");
      const strokeWidth = computed.strokeWidth || "2.4px";
      path.setAttribute("fill", fill);
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", strokeWidth.replace("px", ""));
      path.style.setProperty("fill", fill, "important");
      path.style.setProperty("stroke", stroke, "important");
      path.style.setProperty("stroke-width", strokeWidth, "important");
      if (customDash) {
        path.setAttribute("stroke-dasharray", customDash);
        path.style.setProperty("stroke-dasharray", customDash, "important");
      }
    });
    viewport.querySelectorAll<SVGElement>(".database-art .db-body, .database-art .db-top").forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const customStroke = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-outline")
        : "";
      const customFill = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-fill")
        : "";
      const customDash = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-dasharray")
        : "";
      const computed = getComputedStyle(path);
      const nodeColor = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      const stroke = customStroke || (computed.stroke && computed.stroke !== "none" ? computed.stroke : (nodeColor || "#0ea5c6"));
      const fill = customFill || (computed.fill && computed.fill !== "none" ? computed.fill : "#ffffff");
      const strokeWidth = computed.strokeWidth || "2px";
      path.setAttribute("fill", fill);
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", strokeWidth.replace("px", ""));
      path.style.setProperty("fill", fill, "important");
      path.style.setProperty("stroke", stroke, "important");
      path.style.setProperty("stroke-width", strokeWidth, "important");
      if (customDash) {
        path.setAttribute("stroke-dasharray", customDash);
        path.style.setProperty("stroke-dasharray", customDash, "important");
      }
    });
    viewport.querySelectorAll<SVGElement>(".database-art .db-ring").forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const customStroke = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-outline")
        : "";
      const computed = getComputedStyle(path);
      const nodeColor = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      const stroke = customStroke || (computed.stroke && computed.stroke !== "none" ? computed.stroke : (nodeColor || "#0ea5c6"));
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", "1.6");
      path.style.setProperty("fill", "none", "important");
      path.style.setProperty("stroke", stroke, "important");
      path.style.setProperty("stroke-width", "1.6px", "important");
    });
    viewport.querySelectorAll<SVGElement>(".cloud-art path").forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const customStroke = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-outline")
        : "";
      const customFill = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-fill")
        : "";
      const computed = getComputedStyle(path);
      const nodeColor = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      const stroke = customStroke || (computed.stroke && computed.stroke !== "none" ? computed.stroke : (nodeColor || "#0ea5c6"));
      const fill = customFill || (computed.fill && computed.fill !== "none" ? computed.fill : "#ffffff");
      const strokeWidth = computed.strokeWidth || "2.2px";
      path.setAttribute("fill", fill);
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", strokeWidth.replace("px", ""));
      path.style.setProperty("fill", fill, "important");
      path.style.setProperty("stroke", stroke, "important");
      path.style.setProperty("stroke-width", strokeWidth, "important");
    });
    viewport.querySelectorAll<SVGElement>(".service-hexagon-art path").forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const customStroke = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-outline")
        : "";
      const customFill = node?.classList.contains("has-component-style")
        ? node.style.getPropertyValue("--shape-fill")
        : "";
      const computed = getComputedStyle(path);
      const nodeColor = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      const stroke = customStroke || (computed.stroke && computed.stroke !== "none" ? computed.stroke : (nodeColor || "#0ea5c6"));
      const fill = customFill || (computed.fill && computed.fill !== "none" ? computed.fill : (nodeColor || "#0ea5c6"));
      const strokeWidth = computed.strokeWidth || "2.4px";
      path.setAttribute("fill", fill);
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", strokeWidth.replace("px", ""));
      path.style.setProperty("fill", fill, "important");
      path.style.setProperty("stroke", stroke, "important");
      path.style.setProperty("stroke-width", strokeWidth, "important");
    });
    viewport.querySelectorAll<SVGPathElement>(
      ".shape-fishbone-spine > svg > path, .shape-fishbone-branch .fishbone-branch-spine, .shape-fishbone-branch .fishbone-cause-line",
    ).forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const color = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      const isMainSpine = Boolean(path.closest(".shape-fishbone-spine"));
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", color || "#0ea5c6");
      path.setAttribute("stroke-width", isMainSpine ? "3" : "2");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      path.style.setProperty("fill", "none", "important");
      path.style.setProperty("stroke", color || "#0ea5c6", "important");
      path.style.setProperty("stroke-width", `${isMainSpine ? 3 : 2}px`, "important");
    });
    viewport.querySelectorAll<SVGPathElement>(
      ".shape-fishbone-spine marker path, .shape-fishbone-branch marker path",
    ).forEach((path) => {
      rememberExportSafeFishbonePaint(path);
      const node = path.closest<HTMLElement>(".architecture-node");
      const color = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      path.setAttribute("fill", color || "#0ea5c6");
      path.setAttribute("stroke", "none");
      path.style.setProperty("fill", color || "#0ea5c6", "important");
      path.style.setProperty("stroke", "none", "important");
    });
    viewport.querySelectorAll<SVGCircleElement>(".shape-fishbone-branch marker circle").forEach((circle) => {
      rememberExportSafeFishbonePaint(circle);
      const node = circle.closest<HTMLElement>(".architecture-node");
      const color = node ? getComputedStyle(node).getPropertyValue("--node").trim() : "#0ea5c6";
      circle.setAttribute("fill", "#ffffff");
      circle.setAttribute("stroke", color || "#0ea5c6");
      circle.setAttribute("stroke-width", "1.8");
    });
    viewport.querySelectorAll<SVGTextElement>(".fishbone-cause-label").forEach((label) => {
      rememberExportSafeFishbonePaint(label);
      const computed = getComputedStyle(label);
      label.setAttribute("fill", computed.fill && computed.fill !== "none" ? computed.fill : "#526276");
      label.setAttribute("stroke", "none");
      label.style.setProperty("paint-order", "normal");
      label.style.setProperty("stroke", "none", "important");
      label.style.setProperty("font-size", computed.fontSize);
      label.style.setProperty("font-family", computed.fontFamily);
      label.style.setProperty("font-weight", computed.fontWeight);
    });
    viewport.querySelectorAll<HTMLElement>(".fishbone-circle-disc strong, .fishbone-circle-label").forEach((label) => {
      if (!("exportOriginalStyle" in label.dataset)) {
        label.dataset.exportOriginalStyle = label.getAttribute("style") ?? "__none__";
      }
      const computed = getComputedStyle(label);
      const width = label.getBoundingClientRect().width;
      label.style.setProperty("width", `${width}px`, "important");
      label.style.setProperty("max-width", `${width}px`, "important");
      label.style.setProperty("font-size", computed.fontSize, "important");
      label.style.setProperty("font-family", computed.fontFamily, "important");
      label.style.setProperty("font-weight", computed.fontWeight, "important");
      label.style.setProperty("line-height", computed.lineHeight, "important");
      label.style.setProperty("white-space", computed.whiteSpace, "important");
      label.style.setProperty("overflow-wrap", computed.overflowWrap, "important");
    });
    viewport.querySelectorAll<SVGRectElement>(".react-flow__edge-textbg").forEach((rect) => {
      rememberExportSafeFishbonePaint(rect);
      const computed = getComputedStyle(rect);
      if (computed.fill !== "none" && computed.fill !== "transparent" && computed.fillOpacity !== "0") {
        const fill = computed.fill || "#ffffff";
        rect.setAttribute("fill", fill);
        rect.setAttribute("stroke", fill);
        rect.setAttribute("stroke-width", "4");
      }
    });
  };

  const getDocsLayout = (viewport: HTMLElement, mode: DocsExportMode) => {
    const bounds = getNodesBounds(nodes);
    const { zoom } = getViewport();
    const origin = flowToScreenPosition({ x: 0, y: 0 });
    let left = bounds.x;
    let top = bounds.y;
    let right = bounds.x + bounds.width;
    let bottom = bounds.y + bounds.height;
    // A node-only crop misses connectors that loop around the diagram.
    viewport.querySelectorAll(".edge-visible-path, .edge-label-draggable").forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width && !rect.height) return;
      left = Math.min(left, (rect.left - origin.x) / zoom);
      top = Math.min(top, (rect.top - origin.y) / zoom);
      right = Math.max(right, (rect.right - origin.x) / zoom);
      bottom = Math.max(bottom, (rect.bottom - origin.y) / zoom);
    });
    const padding = 12;
    const cropWidth = right - left + 2 * padding;
    const cropHeight = bottom - top + 2 * padding;
    const tightScale = 3840 / Math.max(cropWidth, cropHeight);
    const page = mode === "full-design"
      ? { width: Math.ceil(cropWidth * tightScale), height: Math.ceil(cropHeight * tightScale) }
      : docsPaperSizes[mode];
    const renderScale = mode === "full-design"
      ? tightScale * docsExportZoom
      : Math.min(page.width / cropWidth, page.height / cropHeight);
    return {
      page,
      renderScale,
      translateX: (page.width - cropWidth * renderScale) / 2 - (left - padding) * renderScale,
      translateY: (page.height - cropHeight * renderScale) / 2 - (top - padding) * renderScale,
    };
  };

  const changeDocsInspectZoom = (change: number) => {
    setDocsInspectZoom((current) =>
      Math.min(4, Math.max(0.1, Math.round((current + change) * 10) / 10)),
    );
  };

  const fitDocsPreview = () => {
    setDocsInspectZoom(1);
    setDocsPreviewPan({ x: 0, y: 0 });
  };

  const startDocsPreviewDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!docsPreviewReady) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    docsPreviewDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: docsPreviewPan.x,
      panY: docsPreviewPan.y,
    };
  };

  const moveDocsPreviewDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = docsPreviewDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setDocsPreviewPan({
      x: drag.panX + event.clientX - drag.startX,
      y: drag.panY + event.clientY - drag.startY,
    });
  };

  const stopDocsPreviewDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (docsPreviewDrag.current?.pointerId !== event.pointerId) return;
    docsPreviewDrag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const zoomDocsPreview = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (!docsPreviewReady) return;
    event.preventDefault();
    changeDocsInspectZoom(event.deltaY < 0 ? 0.2 : -0.2);
  };

  const exportDocsPng = async () => {
    const preview = docsPreviewCanvasRef.current;
    if (exporting || !docsPreviewReady || docsPreviewing || !preview) return;

    setExporting(true);
    setExportNotice("Exporting document PNG…");

    try {
      const blob = await new Promise<Blob | null>((resolve) => preview.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Document image could not be created");

      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.download = `collieai-architecture-docs-${docsExportMode}-${stamp}.png`;
      const downloadUrl = URL.createObjectURL(blob);
      link.href = downloadUrl;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);

      setExportNotice("Document PNG exported");
      setDocsExportOpen(false);
    } catch {
      setExportNotice("Document export could not finish. Try closing other large tabs and export again.");
    } finally {
      setExporting(false);
      window.setTimeout(() => setExportNotice(null), 5200);
    }
  };

  useEffect(() => {
    const renderId = ++docsPreviewRenderIdRef.current;

    if (!docsExportOpen || nodes.length === 0) {
      setDocsPreviewReady(false);
      setDocsPreviewing(false);
      return;
    }

    setDocsPreviewing(true);
    let cancelled = false;
    const timer = window.setTimeout(() => {
      // Canvas rendering cannot be interrupted safely. Coalesce rapid slider
      // changes instead of queueing an expensive render for every value.
      if (docsPreviewInFlightRef.current) return;
      docsPreviewInFlightRef.current = true;
      const renderPreview = async () => {
        if (cancelled || renderId !== docsPreviewRenderIdRef.current) {
          docsPreviewInFlightRef.current = false;
          return;
        }

        const viewport = document.querySelector<HTMLElement>(".react-flow__viewport");
        if (!viewport) {
          docsPreviewInFlightRef.current = false;
          setDocsPreviewReady(false);
          setDocsPreviewing(false);
          return;
        }

        setDocsViewportStyles(viewport);
        prepareExportEdgeLabelStyles(viewport, docsEdgeLabelScale);
        try {
          await document.fonts.ready;
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          if (cancelled || renderId !== docsPreviewRenderIdRef.current) return;

          const { page, renderScale, translateX, translateY } = getDocsLayout(viewport, docsExportMode);
          prepareExportSafeSvgPaint(viewport);
          const renderedCanvas = await toCanvas(viewport, {
            backgroundColor: "#ffffff",
            cacheBust: false,
            pixelRatio: 1,
            fontEmbedCSS: EMBEDDED_FONTS_CSS,
            width: page.width,
            height: page.height,
            style: {
              width: `${page.width}px`,
              height: `${page.height}px`,
              transformOrigin: "top left",
              transform: `translate(${translateX}px, ${translateY}px) scale(${renderScale})`,
              fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
            },
            filter: isExportSafeDomNode,
          });
          if (cancelled || renderId !== docsPreviewRenderIdRef.current) return;

          const previewCanvas = docsPreviewCanvasRef.current;
          const context = previewCanvas?.getContext("2d");
          if (!previewCanvas || !context) throw new Error("Preview canvas is unavailable");

          previewCanvas.width = renderedCanvas.width;
          previewCanvas.height = renderedCanvas.height;
          context.imageSmoothingEnabled = true;
          context.imageSmoothingQuality = "high";
          context.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
          context.drawImage(renderedCanvas, 0, 0);
          setDocsPreviewReady(true);
        } catch {
          if (!cancelled && renderId === docsPreviewRenderIdRef.current) {
            setDocsPreviewReady(false);
          }
        } finally {
          clearDocsViewportStyles(viewport);
          docsPreviewInFlightRef.current = false;
          if (!cancelled && renderId === docsPreviewRenderIdRef.current) {
            setDocsPreviewing(false);
          }
          if (renderId !== docsPreviewRenderIdRef.current) {
            setDocsPreviewRefreshTick((current) => current + 1);
          }
        }
      };
      void renderPreview();
    }, 75);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    docsExportMode,
    docsExportOpen,
    docsExportZoom,
    docsShowTitles,
    docsShowDescriptions,
    docsTitleScale,
    docsDescriptionScale,
    docsEdgeLabelScale,
    docsPreviewRefreshTick,
    edges,
    nodes,
  ]);

  const openDocsExport = () => {
    // Each document-export session starts from the live diagram exactly as it
    // is now. Export-only changes are temporary and begin only after the user
    // changes an option in this dialog.
    setSelectedId(null);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
    setNodes((current) => current.map((node) => node.selected ? { ...node, selected: false } : node));
    setEdges((current) => current.map((edgeItem) => edgeItem.selected ? { ...edgeItem, selected: false } : edgeItem));

    setDocsExportMode(nodes.some((node) => node.className?.includes("collie-landscape-section")) ? "landscape-letter" : "full-design");
    setDocsShowTitles(true);
    setDocsShowDescriptions(true);
    setDocsTitleScale(1);
    setDocsDescriptionScale(1);
    setDocsEdgeLabelScale(1);
    setDocsExportZoom(1);
    setDocsPreviewPan({ x: 0, y: 0 });
    // Start fitted so the preview shows the same complete arrangement as the
    // live canvas. The user can zoom in only when they choose to inspect it.
    setDocsInspectZoom(1);
    setDocsPreviewReady(false);
    setDocsPreviewRefreshTick((tick) => tick + 1);
    setDocsExportOpen(true);
  };

  const resetDiagram = () => {
    const wsId = workspaceId.current;
    const showDemo = wsId === "collie" && activePageId === "main";
    window.localStorage.removeItem(pageStorageKey(wsId, activePageId));
    if (showDemo) window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    setNodes(showDemo ? initialNodes : []);
    setEdges(showDemo ? initialEdges : []);
    setSelectedId(null);
    setSelectedEdgeId(null);
    window.setTimeout(() => fitView({ padding: 0.08, duration: 500 }), 30);
  };

  const applySmartLandscapeLayout = () => {
    const componentIds = new Set(nodes.filter((node) => !node.parentId).map((node) => node.id));
    const layout = ["input", "media", "response", "router", "n8n", "tutor", "continue"].every((id) => componentIds.has(id))
      ? layoutCollieArchitecture(nodes, edges)
      : layoutRevisedArchitecture(nodes, edges);
    if (layout) {
      setNodes(layout.nodes);
      setEdges(layout.edges);
    } else {
      applyAutomaticLandscapeLayout();
    }
    setSelectedId(null);
    setSelectedEdgeId(null);
    setExportNotice("Smart landscape layout applied.");
    window.setTimeout(() => setExportNotice(null), 2600);
    window.setTimeout(() => fitView({ padding: 0.1, duration: 550 }), 30);
  };

  const applyAutomaticLandscapeLayout = () => {
    const components = nodes.filter(
      (node) => node.data.shape !== "legend" && node.data.shape !== "legend-key",
    );
    if (!components.length) return;

    const componentIds = new Set(components.map((node) => node.id));
    const incoming = new Map(components.map((node) => [node.id, 0]));
    const outgoing = new Map(components.map((node) => [node.id, [] as string[]]));
    edges.forEach((edgeItem) => {
      if (!componentIds.has(edgeItem.source) || !componentIds.has(edgeItem.target)) return;
      outgoing.get(edgeItem.source)?.push(edgeItem.target);
      incoming.set(edgeItem.target, (incoming.get(edgeItem.target) ?? 0) + 1);
    });

    const byId = new Map(components.map((node) => [node.id, node]));
    const layer = new Map<string, number>();
    const queue = components
      .filter((node) => (incoming.get(node.id) ?? 0) === 0)
      .sort((a, b) => a.position.y - b.position.y);
    queue.forEach((node) => layer.set(node.id, 0));

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const current = queue[cursor];
      const currentLayer = layer.get(current.id) ?? 0;
      (outgoing.get(current.id) ?? []).forEach((targetId) => {
        layer.set(targetId, Math.max(layer.get(targetId) ?? 0, currentLayer + 1));
        const remaining = (incoming.get(targetId) ?? 1) - 1;
        incoming.set(targetId, remaining);
        if (remaining === 0 && byId.has(targetId)) queue.push(byId.get(targetId)!);
      });
    }

    // Cycles such as a “continue” route receive a final column instead of
    // preventing the rest of the diagram from being laid out.
    const lastLayer = Math.max(0, ...layer.values());
    components.forEach((node) => {
      if (!layer.has(node.id)) layer.set(node.id, lastLayer + 1);
    });

    const columns = new Map<number, ArchitectureNode[]>();
    components.forEach((node) => {
      const index = layer.get(node.id) ?? 0;
      columns.set(index, [...(columns.get(index) ?? []), node]);
    });
    const largestColumn = Math.max(...[...columns.values()].map((column) => column.length));
    const positioned = nodes.map((node) => {
      if (!componentIds.has(node.id)) return node;
      const columnIndex = layer.get(node.id) ?? 0;
      const column = (columns.get(columnIndex) ?? []).sort((a, b) => a.position.y - b.position.y);
      const rowIndex = column.findIndex((item) => item.id === node.id);
      return {
        ...node,
        position: {
          x: 80 + columnIndex * 370,
          y: 90 + (largestColumn - column.length) * 95 + rowIndex * 190,
        },
      };
    });
    const withLegendFrames = positioned.map((node) => {
      if (node.data.shape !== "legend") return node;
      const frame = getLegendFrame(positioned, node.data.legendNodeIds ?? []);
      return frame
        ? { ...node, position: frame.position, style: { ...node.style, width: frame.width, height: frame.height, zIndex: 0 } }
        : node;
    });

    setNodes(synchronizeLegendKey(withLegendFrames));
    setEdges((current) =>
      current.map((edgeItem) =>
        componentIds.has(edgeItem.source) && componentIds.has(edgeItem.target)
          ? { ...edgeItem, sourceHandle: "right", targetHandle: "left" }
          : edgeItem,
      ),
    );
  };

  const addNode = () => {
    if (!nodeDraft.label.trim()) return;
    const id = `service-${Date.now()}`;
    const canvasPoint = screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    if (nodeDraft.shape === "fishbone-template") {
      const categoryCount = Math.max(2, Math.min(8, Math.round(nodeDraft.fishboneCategoryCount ?? 6)));
      const causeCount = Math.max(1, Math.min(8, Math.round(nodeDraft.fishboneLineCount ?? 3)));
      const pairCount = Math.ceil(categoryCount / 2);
      const branchWidth = 360;
      const branchHeight = 82 + causeCount * 42;
      const columnSpacing = 405;
      const spineWidth = pairCount * columnSpacing + 170;
      const originX = canvasPoint.x - spineWidth / 2;
      const spineY = canvasPoint.y;
      const templateId = Date.now();
      const spineId = `fishbone-spine-${templateId}`;
      const effectId = `fishbone-effect-${templateId}`;
      const generatedNodes: ArchitectureNode[] = [{
        ...n(spineId, originX + 35, spineY, "Main spine", "", "fishbone-spine", "route", nodeDraft.tone, undefined, undefined, "fishbone"),
        data: { label: "Main spine", description: "", shape: "fishbone-spine", icon: "route", tone: nodeDraft.tone, componentCategory: "fishbone", legendColor: nodeDraft.legendColor },
        style: { width: spineWidth - 65, height: 42 },
      }];
      for (let index = 0; index < categoryCount; index += 1) {
        const side: "top" | "bottom" = index % 2 === 0 ? "top" : "bottom";
        const column = Math.floor(index / 2);
        const branchX = originX + 70 + column * columnSpacing;
        const branchY = side === "top" ? spineY - branchHeight + 32 : spineY + 11;
        const branchId = `fishbone-branch-${templateId}-${index}`;
        const circleId = `fishbone-category-${templateId}-${index}`;
        generatedNodes.push({
          ...n(branchId, branchX, branchY, `Category ${index + 1} causes`, "", "fishbone-branch", "route", nodeDraft.tone, undefined, undefined, "fishbone"),
          data: {
            label: `Category ${index + 1} causes`, description: "", shape: "fishbone-branch", icon: "route", tone: nodeDraft.tone,
            componentCategory: "fishbone", legendColor: nodeDraft.legendColor, fishboneLineCount: causeCount,
            fishboneLabels: Array.from({ length: causeCount }, (_, causeIndex) => `Cause ${causeIndex + 1}`), fishboneSide: side,
            fishboneEndMarker: nodeDraft.fishboneEndMarker ?? "arrow",
            fishboneLineLengths: Array.from({ length: causeCount }, () => 100),
            fishboneLabelSizes: Array.from({ length: causeCount }, () => 11),
            fishboneTextSize: nodeDraft.fishboneTextSize ?? 11,
          },
          style: { width: branchWidth, height: branchHeight },
        });
        generatedNodes.push({
          ...n(circleId, branchX - 57, side === "top" ? branchY - 26 : branchY + branchHeight - 50, `Category ${index + 1}`, "", "fishbone-circle", "server", nodeDraft.tone, undefined, undefined, "fishbone"),
          data: { label: `Category ${index + 1}`, description: "", shape: "fishbone-circle", icon: "server", tone: nodeDraft.tone, componentCategory: "fishbone", legendColor: nodeDraft.legendColor, fishboneCircleIconMode: false, fishboneCircleTextSize: 10, fishboneCircleTextBold: true },
          style: { width: 150, height: 126 },
        });
      }
      generatedNodes.push({
        ...n(effectId, originX + spineWidth - 105, spineY - 43, nodeDraft.label.trim() || "Effect", "", "fishbone-circle", "alert", nodeDraft.tone, undefined, undefined, "fishbone"),
        data: { label: nodeDraft.label.trim() || "Effect", description: "", shape: "fishbone-circle", icon: "alert", tone: nodeDraft.tone, componentCategory: "fishbone", legendColor: nodeDraft.legendColor, fishboneCircleIconMode: false, fishboneCircleTextSize: 10, fishboneCircleTextBold: true },
        style: { width: 150, height: 126 },
      });
      setNodes((current) => [...current, ...generatedNodes]);
      setSelectedId(effectId);
      setSelectedEdgeId(null);
      setCreatorOpen(false);
      setNodeDraft(createNodeDraft());
      setSelectedCreatorOption(null);
      setInspectorOpen(true);
      window.setTimeout(() => fitView({ padding: 0.12, duration: 550 }), 30);
      return;
    }
    const baseNode = n(
        id,
        canvasPoint.x - 135,
        canvasPoint.y - 45,
        nodeDraft.label.trim(),
        (nodeDraft.description ?? "").trim(),
        nodeDraft.shape,
        nodeDraft.icon,
        nodeDraft.tone,
        nodeDraft.serviceLogo,
        nodeDraft.serviceSymbol,
        nodeDraft.componentCategory,
      );
    const fishboneLineCount = Math.max(1, Math.min(8, Math.round(nodeDraft.fishboneLineCount ?? 3)));
    const fishboneSize = nodeDraft.shape === "fishbone-branch"
      ? { width: 390, height: 82 + fishboneLineCount * 42 }
      : nodeDraft.shape === "fishbone-circle" ? defaultShapeSize("fishbone-circle") : null;
    const newNode: ArchitectureNode = {
      ...baseNode,
      data: {
        ...baseNode.data,
        ...nodeDraft,
        label: nodeDraft.label.trim(),
        description: (nodeDraft.description ?? "").trim(),
      },
      ...(fishboneSize ? { style: { width: fishboneSize.width, height: fishboneSize.height } } : {}),
    };
    setNodes((current) => [...current, newNode]);
    setSelectedId(id);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
    setCreatorOpen(false);
    setNodeDraft(createNodeDraft());
    setSelectedCreatorOption(null);
    setInspectorOpen(true);
  };

  const addTextNode = (canvasPoint?: { x: number; y: number }, startEditing = false) => {
    if (!textDraft.label.trim() && !startEditing) return;
    const id = `text-${Date.now()}`;
    const placement = canvasPoint ?? screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    setNodes((current) => [
      ...current,
      {
        ...n(id, placement.x - 90, placement.y - 16, textDraft.label.trim(), "", "text", "sparkles", "slate"),
        data: {
          ...textDraft,
          label: textDraft.label.trim(),
          editing: startEditing,
          onLabelChange: (label) => setNodes((items) => items.map((node) =>
            node.id === id ? { ...node, data: { ...node.data, label } } : node,
          )),
          onEditingChange: (editing) => setNodes((items) => items.map((node) =>
            node.id === id ? { ...node, data: { ...node.data, editing } } : node,
          )),
        },
        style: { width: 200, height: 40 },
      },
    ]);
    setSelectedId(id);
    setSelectedEdgeId(null);
    setTextOpen(false);
    setTextPlacementMode(false);
    setTextDraft({ label: "Text", description: "", shape: "text", icon: "sparkles", tone: "slate" });
  };

  const startTextPlacement = () => {
    setCreatorOpen(false);
    setLegendCreatorOpen(false);
    setAnimationOpen(false);
    setTextOpen(false);
    setTextDraft((draft) => ({ ...draft, label: draft.label === "Text" ? "" : draft.label }));
    setTextPlacementMode(true);
  };

  const persistComments = (nextComments: DiagramComment[]) => {
    setLocalStorageItem(
      commentsStorageKey(workspaceId.current, activePageId),
      JSON.stringify(nextComments),
    );
  };

  const syncCommentMarkers = (nextComments: DiagramComment[]) => {
    setNodes((current) => [
      ...current.filter((node) => node.data.shape !== "comment"),
      ...commentMarkers(nextComments),
    ]);
  };

  const addComment = () => {
    if (!commentComposer || !commentDraft.trim()) return;
    const comment: DiagramComment = {
      id: `comment-${Date.now()}`,
      author: "Yestin Guarin",
      text: commentDraft.trim(),
      createdAt: new Date().toISOString(),
      position: commentComposer.position,
      replies: [],
    };
    const nextComments = [...comments, comment];
    setComments(nextComments);
    persistComments(nextComments);
    syncCommentMarkers(nextComments);
    setSelectedCommentId(comment.id);
    setCommentsOpen(true);
    setCommentComposer(null);
    setCommentDraft("");
  };

  const addCommentReply = (commentId: string) => {
    if (!replyDraft.trim()) return;
    const reply: DiagramCommentReply = {
      id: `reply-${Date.now()}`,
      author: "Yestin Guarin",
      text: replyDraft.trim(),
      createdAt: new Date().toISOString(),
    };
    const nextComments = comments.map((comment) =>
      comment.id === commentId ? { ...comment, replies: [...comment.replies, reply] } : comment,
    );
    setComments(nextComments);
    persistComments(nextComments);
    setReplyDraft("");
  };

  const updateComment = (commentId: string, update: Partial<DiagramComment>) => {
    const nextComments = comments.map((comment) =>
      comment.id === commentId ? { ...comment, ...update } : comment,
    );
    setComments(nextComments);
    persistComments(nextComments);
  };

  const deleteComment = (commentId: string) => {
    const nextComments = comments.filter((comment) => comment.id !== commentId);
    setComments(nextComments);
    persistComments(nextComments);
    syncCommentMarkers(nextComments);
    setCommentActionsOpen(false);
    setCommentThread(null);
    setSelectedCommentId((current) => current === commentId ? null : current);
  };

  const updateDraggedCommentPosition = (node: ArchitectureNode, persist = false) => {
    const commentId = node.data.commentId;
    if (node.data.shape !== "comment" || !commentId) return;

    const position = { x: node.position.x, y: node.position.y };
    setCommentThread((current) =>
      current?.id === commentId
        ? { ...current, position: { x: position.x + 34, y: position.y + 34 } }
        : current,
    );
    if (!persist) return;

    setComments((current) => {
      const next = current.map((comment) =>
        comment.id === commentId ? { ...comment, position } : comment,
      );
      persistComments(next);
      return next;
    });
  };

  const findAlignmentGuides = useCallback((draggedNode: ArchitectureNode) => {
    if (["comment", "legend", "legend-key"].includes(draggedNode.data.shape)) return [];

    const snapDistance = 6;
    const draggedSize = nodeSize(draggedNode);
    const draggedX = [
      draggedNode.position.x,
      draggedNode.position.x + draggedSize.width / 2,
      draggedNode.position.x + draggedSize.width,
    ];
    const draggedY = [
      draggedNode.position.y,
      draggedNode.position.y + draggedSize.height / 2,
      draggedNode.position.y + draggedSize.height,
    ];
    let closestX: { distance: number; position: number; node: ArchitectureNode } | null = null;
    let closestY: { distance: number; position: number; node: ArchitectureNode } | null = null;

    for (const candidate of nodes) {
      if (
        candidate.id === draggedNode.id ||
        candidate.selected ||
        ["comment", "legend", "legend-key"].includes(candidate.data.shape)
      ) continue;

      const candidateSize = nodeSize(candidate);
      const candidateX = [
        candidate.position.x,
        candidate.position.x + candidateSize.width / 2,
        candidate.position.x + candidateSize.width,
      ];
      const candidateY = [
        candidate.position.y,
        candidate.position.y + candidateSize.height / 2,
        candidate.position.y + candidateSize.height,
      ];

      for (const source of draggedX) {
        for (const target of candidateX) {
          const distance = Math.abs(source - target);
          if (distance <= snapDistance && (!closestX || distance < closestX.distance)) {
            closestX = { distance, position: target, node: candidate };
          }
        }
      }
      for (const source of draggedY) {
        for (const target of candidateY) {
          const distance = Math.abs(source - target);
          if (distance <= snapDistance && (!closestY || distance < closestY.distance)) {
            closestY = { distance, position: target, node: candidate };
          }
        }
      }
    }

    const guides: AlignmentGuide[] = [];
    if (closestX) {
      const targetSize = nodeSize(closestX.node);
      guides.push({
        axis: "x",
        position: closestX.position,
        start: Math.min(draggedNode.position.y, closestX.node.position.y) - 24,
        end: Math.max(
          draggedNode.position.y + draggedSize.height,
          closestX.node.position.y + targetSize.height,
        ) + 24,
      });
    }
    if (closestY) {
      const targetSize = nodeSize(closestY.node);
      guides.push({
        axis: "y",
        position: closestY.position,
        start: Math.min(draggedNode.position.x, closestY.node.position.x) - 24,
        end: Math.max(
          draggedNode.position.x + draggedSize.width,
          closestY.node.position.x + targetSize.width,
        ) + 24,
      });
    }
    return guides;
  }, [nodes]);

  const addLegendArea = () => {
    if (!legendDraft.label.trim() || legendDraft.nodeIds.length === 0) return;
    const frame = getLegendFrame(nodes, legendDraft.nodeIds);
    if (!frame) return;

    const id = `legend-${Date.now()}`;
    const legendNode: ArchitectureNode = {
      id,
      type: "architecture",
      position: frame.position,
      data: {
        label: legendDraft.label.trim(),
        description: "",
        shape: "legend",
        icon: "dashboard",
        tone: "slate",
        legendColor: legendDraft.color,
        legendOpacity: legendDraft.opacity,
        legendNodeIds: legendDraft.nodeIds,
      },
      style: {
        width: frame.width,
        height: frame.height,
        zIndex: -1,
      },
    };

    setNodes((current) => synchronizeLegendKey([legendNode, ...current]));
    setSelectedId(id);
    setSelectedEdgeId(null);
    setLegendCreatorOpen(false);
    setLegendDraft(createLegendDraft());
    setInspectorOpen(true);
  };

  const updateLegendMembers = (legendId: string, nodeIds: string[]) => {
    setNodes((current) => {
      const frame = getLegendFrame(current, nodeIds);
      return synchronizeLegendKey(current.map((node) =>
        node.id === legendId
          ? {
              ...node,
              ...(frame ? { position: frame.position } : {}),
              data: { ...node.data, legendNodeIds: nodeIds },
              style: {
                ...node.style,
                ...(frame ? { width: frame.width, height: frame.height } : {}),
                zIndex: -1,
              },
            }
          : node,
      ));
    });
  };

  const fitLegendToMembers = (legendId: string) => {
    const legend = nodes.find((node) => node.id === legendId);
    if (!legend) return;
    updateLegendMembers(legendId, legend.data.legendNodeIds ?? []);
  };

  const removeLegendArea = (legendId: string) => {
    setNodes((current) =>
      synchronizeLegendKey(current.filter((node) => node.id !== legendId)),
    );
    setSelectedId(null);
    setInspectorOpen(false);
  };

  // ── Group / Ungroup (Ctrl+G / Ctrl+Shift+G) ─────────────────────────────────

  const groupNodes = useCallback(() => {
    const NON_GROUPABLE = ["comment", "legend", "legend-key", "group"];
    const selected = nodes.filter(
      (node) => node.selected && !NON_GROUPABLE.includes(node.data.shape),
    );
    if (selected.length < 2) return;

    const padding = 32;
    const minX = Math.min(...selected.map((node) => node.position.x)) - padding;
    const minY = Math.min(...selected.map((node) => node.position.y)) - padding;
    const maxX = Math.max(
      ...selected.map((node) => node.position.x + ((node.measured?.width ?? (node.style?.width as number)) || 190)),
    ) + padding;
    const maxY = Math.max(
      ...selected.map((node) => node.position.y + ((node.measured?.height ?? (node.style?.height as number)) || 80)),
    ) + padding;

    const groupId = `group-${Date.now()}`;
    const groupNode: ArchitectureNode = {
      id: groupId,
      type: "architecture",
      position: { x: minX, y: minY },
      data: {
        label: "Group",
        description: "",
        shape: "group",
        icon: "dashboard",
        tone: "slate",
      },
      style: { width: maxX - minX, height: maxY - minY, zIndex: -1 },
      selected: true,
    };

    // Children positions become relative to the group container
    const selectedIds = new Set(selected.map((node) => node.id));
    const childNodes = selected.map((node) => ({
      ...node,
      parentId: groupId,
      extent: "parent" as const,
      position: { x: node.position.x - minX, y: node.position.y - minY },
      selected: false,
    }));

    setNodes((current) => [
      ...current.filter((node) => !selectedIds.has(node.id)),
      groupNode,
      ...childNodes,
    ]);
    setSelectedId(groupId);
    setSelectedEdgeId(null);
    setInspectorOpen(false);
  }, [nodes, setNodes, setSelectedId, setSelectedEdgeId, setInspectorOpen]);

  const ungroupNodes = useCallback((groupId: string) => {
    setNodes((current) => {
      const group = current.find((node) => node.id === groupId);
      if (!group || group.data.shape !== "group") return current;

      const children = current.filter((node) => node.parentId === groupId);
      const absoluteChildren = children.map((node) => ({
        ...node,
        parentId: undefined,
        extent: undefined,
        position: {
          x: node.position.x + group.position.x,
          y: node.position.y + group.position.y,
        },
        selected: true,
      }));

      return [
        ...current.filter((node) => node.id !== groupId && node.parentId !== groupId),
        ...absoluteChildren,
      ];
    });
    setSelectedId(null);
    setSelectedEdgeId(null);
  }, [setNodes, setSelectedId, setSelectedEdgeId]);

  // Keep the stable refs in sync with the latest callback instances so the
  // early keydown handler always calls the up-to-date closure.
  groupNodesRef.current = groupNodes;
  ungroupNodesRef.current = ungroupNodes;

  // Keep untouched nodes and edges referentially stable while dragging. This
  // lets React Flow skip repainting the rest of the diagram on each pointer frame.
  const renderedNodes = useMemo(() => {
    const hasAnimationState = animActiveIds.size > 0 || animCompletedIds.size > 0;
    return nodes.map((node) => {
      if (node.data.shape === "database") {
        const columnCount = node.data.erdExpanded
          ? normalizeErdColumns(node.data.erdColumns).filter((column) => column.name.trim()).length
          : 0;
        const height = 52 + columnCount * 28;
        const state = hasAnimationState
          ? (animActiveIds.has(node.id) ? "active" : animCompletedIds.has(node.id) ? "completed" : "inactive")
          : node.data._animState;
        return {
          ...node,
          width: 270,
          height,
          style: { ...node.style, width: 270, height },
          data: {
            ...node.data,
            _animState: state,
            onErdExpandedChange: (expanded: boolean) => setNodes((items) => items.map((item) =>
              item.id === node.id ? { ...item, data: { ...item.data, erdExpanded: expanded } } : item,
            )),
          },
        };
      }
      if (node.data.shape === "text") {
        return {
          ...node,
          data: {
            ...node.data,
            onLabelChange: (label: string) => setNodes((items) => items.map((item) => item.id === node.id ? { ...item, data: { ...item.data, label } } : item)),
            onEditingChange: (editing: boolean) => setNodes((items) => items.map((item) => item.id === node.id ? { ...item, data: { ...item.data, editing } } : item)),
            onTextStyleChange: (patch: Partial<ArchitectureNodeData>) => setNodes((items) => items.map((item) => item.id === node.id ? { ...item, data: { ...item.data, ...patch } } : item)),
          },
        };
      }
      if (node.data.shape === "legend-key" || node.data.shape === "legend") {
        return {
          ...node,
          data: {
            ...node.data,
            onFlipOrientation: () => {
              setNodes((items) => items.map((item) => {
                if (item.id !== node.id) return item;
                const curAngle = item.data.rotation ?? 0;
                const nextAngle = (curAngle + 90) % 360;
                return {
                  ...item,
                  data: {
                    ...item.data,
                    rotation: nextAngle,
                  },
                };
              }));
            },
          },
        };
      }
      const nodeWithTextEditor = {
        ...node,
        data: {
          ...node.data,
          onTextEditingChange: (target: ComponentTextTarget) => {
            setSelectedId(node.id);
            setSelectedEdgeId(null);
            setInspectorOpen(true);
            setNodes((items) => items.map((item) => item.id === node.id
              ? { ...item, data: { ...item.data, editingTextTarget: target } }
              : item,
            ));
          },
        },
      };
      if (!hasAnimationState) return nodeWithTextEditor;
      const state = animActiveIds.has(node.id) ? "active" : animCompletedIds.has(node.id) ? "completed" : "inactive";
      return { ...nodeWithTextEditor, data: { ...nodeWithTextEditor.data, _animState: state } };
    });
  }, [animActiveIds, animCompletedIds, nodes, setNodes, setSelectedEdgeId, setSelectedId]);

  const diagramLabelBoxes = useMemo(() => edges.flatMap((edge) => {
    const box = renderedLabelBoxes[edge.id];
    return edge.label && box ? [{ ...box, edgeId: edge.id }] : [];
  }), [edges, renderedLabelBoxes]);

  const renderedEdges = useMemo(() => edges.map((edgeItem) => {
    const isErdRelationship = nodes.find((node) => node.id === edgeItem.source)?.data.shape === "database"
      && nodes.find((node) => node.id === edgeItem.target)?.data.shape === "database";
    const edgeData = edgeItem.data as { sourceCardinality?: ErdCardinality; targetCardinality?: ErdCardinality } | undefined;
    const targetCardinality = isErdRelationship ? (edgeData?.targetCardinality ?? "many") : "default";

    const strokeColor =
      typeof edgeItem.style?.stroke === "string" && edgeItem.style.stroke !== "#64748b"
        ? edgeItem.style.stroke
        : "#000000";

    const resolvedMarkerEnd =
      isErdRelationship && targetCardinality !== "default"
        ? undefined
        : edgeItem.markerEnd && typeof edgeItem.markerEnd === "object"
          ? {
              ...edgeItem.markerEnd,
              color:
                typeof edgeItem.markerEnd.color === "string" && edgeItem.markerEnd.color !== "#64748b"
                  ? edgeItem.markerEnd.color
                  : strokeColor,
            }
          : { type: MarkerType.ArrowClosed, color: strokeColor };

    return {
      ...edgeItem,
      style: {
        ...edgeItem.style,
        stroke: strokeColor,
      },
      markerEnd: resolvedMarkerEnd,
      selected: edgeItem.selected || edgeItem.id === selectedEdgeId,
      data: {
        ...edgeItem.data,
        diagramLabelBoxes,
        onLabelBoxChange: updateEdgeLabelBox,
        ...(isErdRelationship ? {
          sourceCardinality: edgeData?.sourceCardinality ?? "one",
          targetCardinality,
        } : {}),
        onJointsChange: (joints: EdgeBend[]) => updateEdgeJoints(edgeItem.id, joints),
        onLabelPositionChange: (position?: EdgeBend) => updateEdgeLabelPosition(edgeItem.id, position),
        onSelect: () => {
          setSelectedEdgeId(edgeItem.id);
          setSelectedId(null);
          setInspectorOpen(true);
        },
      },
    };
  }), [edges, nodes, selectedEdgeId, diagramLabelBoxes, updateEdgeLabelBox, updateEdgeJoints, updateEdgeLabelPosition, setSelectedEdgeId, setSelectedId, setInspectorOpen]);
  const activeAnnotationConfig = annotationTool === "eraser" ? null : annotationConfig[annotationTool];

  return (
    <main ref={architectureShellRef} className={`architecture-shell ${drawPresentationOpen ? "draw-presentation-mode" : ""}`}>
      <header className="topbar">
        <div className="brand">
          <button className="brand-mark" onClick={onGoHome} title="Back to home" aria-label="Back to home"><Network size={19} /></button>
          <div>
            <strong>{workflowTitle}</strong>
            <span>System architecture</span>
          </div>
        </div>
        <div className="topbar-center">
          <span className="status-dot" />
          Interactive system map
        </div>
        <div className="topbar-actions">
          <button
            className={`button secondary ${pagesOpen ? "active" : ""}`}
            onClick={() => setPagesOpen((open) => !open)}
            title="Open architecture pages"
          >
            <FolderOpen size={15} /> <span className="button-label">Pages ({pages.length})</span>
          </button>
          <button className="button secondary export-button" onClick={openDocsExport} disabled={exporting} title="Export a readable one-page document PNG">
            {exporting ? <LoaderCircle className="spin" size={15} /> : <FileText size={15} />}
            <span className="button-label">Docs PNG</span>
          </button>
          <button className="button secondary export-button" onClick={exportPng} disabled={exporting} title="Export a smart-cropped high-resolution PNG">
            {exporting ? <LoaderCircle className="spin" size={15} /> : <Download size={15} />}
            <span className="button-label">{exporting ? "Rendering…" : "Export PNG"}</span>
          </button>
          <button
            className={`button secondary ${historyOpen ? "active" : ""}`}
            onClick={() => {
              setHistoryOpen((open) => !open);
              setPagesOpen(false);
              setInspectorOpen(false);
            }}
            title="Open auto-save version history"
          >
            <HistoryIcon size={15} />
            <span className="button-label">History ({historyEntries.length})</span>
          </button>
          <button className="button primary" onClick={saveDiagram}>
            {autoSaveState === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
            <span className="button-label">
              {autoSaveState === "saving" ? "Saving…" : saved ? "Saved" : "Auto-saved"}
            </span>
          </button>
        </div>
      </header>

      <nav className="tool-navbar" aria-label="Diagram tools">
        <div className="tool-navbar-label">
          <span>PAGE {String(pages.findIndex((page) => page.id === activePageId) + 1).padStart(2, "0")}</span>
          <strong>{pages.find((page) => page.id === activePageId)?.name || "Untitled architecture"}</strong>
        </div>
        <div className="tool-navbar-actions">
          <button className="button secondary present-button" onClick={() => void startDrawPresentation()} title="Present fullscreen with drawing tools">
            <Play size={15} /> <span className="button-label">Present</span>
          </button>
          <button
            className="button secondary"
            onClick={applySmartLandscapeLayout}
            title="Arrange components in a landscape-friendly left-to-right flow"
          >
            <Maximize2 size={15} /> <span className="button-label">Smart landscape</span>
          </button>
          <button className="button secondary" onClick={resetDiagram} title="Restore original diagram">
            <RefreshCcw size={15} /> <span className="button-label">Reset</span>
          </button>
          <button
            className="button secondary export-button tool-duplicate"
            onClick={exportPng}
            disabled={exporting}
            title="Export a smart-cropped high-resolution PNG"
          >
            {exporting ? <LoaderCircle className="spin" size={15} /> : <Download size={15} />}
            <span className="button-label">{exporting ? "Rendering…" : "Export PNG"}</span>
          </button>
          <button
            className={`button secondary tool-duplicate ${historyOpen ? "active" : ""}`}
            onClick={() => {
              setHistoryOpen((open) => !open);
              setPagesOpen(false);
              setInspectorOpen(false);
              setAnimationOpen(false);
            }}
            title="Open auto-save version history"
          >
            <HistoryIcon size={15} />
            <span className="button-label">History ({historyEntries.length})</span>
          </button>
          <button className="button primary tool-duplicate" onClick={saveDiagram}>
            {autoSaveState === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
            <span className="button-label">
              {autoSaveState === "saving" ? "Savingâ€¦" : saved ? "Saved" : "Auto-saved"}
            </span>
          </button>
        </div>
      </nav>

      <aside className={`page-manager ${pagesOpen ? "is-open" : ""}`} aria-label="Architecture pages">
        <div className="inspector-head">
          <div>
            <span>PROJECT FOLDER</span>
            <strong>Architecture pages</strong>
          </div>
          <button aria-label="Close pages" onClick={() => setPagesOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="page-manager-body">
          <p>Keep multiple diagrams in this project. Each page has its own nodes and connections.</p>
          <div className="page-list">
            {pages.map((page, index) => (
              <div className={`page-row ${page.id === activePageId ? "active" : ""}`} key={page.id}>
                <button className="page-select" onClick={() => switchPage(page.id)}>
                  <FileText size={16} />
                  <span>
                    <strong>{page.name || `Page ${index + 1}`}</strong>
                    <small>{page.id === activePageId ? "Open now" : "Open page"}</small>
                  </span>
                </button>
                <button
                  className="page-delete"
                  aria-label={`Move ${page.name || "Untitled page"} to trash`}
                  onClick={() => requestPageDeletion(page, "trash")}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <label className="page-name-field">
            <span>Current page name</span>
            <input
              value={pages.find((page) => page.id === activePageId)?.name ?? ""}
              onChange={(event) => renamePage(activePageId, event.target.value)}
              placeholder="Name this architecture page"
            />
          </label>
          <button className="add-page-button" onClick={addPage}>
            <Plus size={16} />
            Add a new blank page
          </button>
          <section className={`trash-section ${trashOpen ? "is-open" : ""}`}>
            <button className="trash-toggle" onClick={() => setTrashOpen((open) => !open)}>
              <span><Trash2 size={15} /> Trash</span>
              <small>{trashedPages.length}</small>
            </button>
            {trashOpen ? (
              <div className="trash-list">
                {trashedPages.length ? (
                  trashedPages.map((page) => (
                    <div className="trash-row" key={page.id}>
                      <div>
                        <strong>{page.name || "Untitled page"}</strong>
                        <small>
                          Deleted{" "}
                          {page.deletedAt
                            ? new Date(page.deletedAt).toLocaleDateString()
                            : "recently"}
                        </small>
                      </div>
                      <div className="trash-actions">
                        <button
                          aria-label={`Restore ${page.name || "Untitled page"}`}
                          title="Restore page"
                          onClick={() => restorePage(page)}
                        >
                          <RotateCcw size={14} />
                        </button>
                        <button
                          className="danger"
                          aria-label={`Permanently delete ${page.name || "Untitled page"}`}
                          title="Permanently delete"
                          onClick={() => requestPageDeletion(page, "permanent")}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="trash-empty">Deleted pages will appear here.</p>
                )}
              </div>
            ) : null}
          </section>
        </div>
      </aside>

      <aside className={`history-panel ${historyOpen ? "is-open" : ""}`} aria-label="Version history">
        <div className="inspector-head">
          <div>
            <span>VERSION HISTORY</span>
            <strong>Auto-saved changes</strong>
          </div>
          <button aria-label="Close history" onClick={() => setHistoryOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="history-panel-body">
          <div className="history-autosave-status">
            {autoSaveState === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
            <span>
              <strong>{autoSaveState === "saving" ? "Saving changes" : "All changes saved"}</strong>
              <small>Versions are grouped after you pause editing.</small>
            </span>
          </div>
          {historyEntries.length ? (
            <div className="history-list">
              {historyGroups.map((group, groupIndex) => (
                <details className="history-date-group" key={group.key} defaultOpen={groupIndex === 0}>
                  <summary>
                    <span>{group.label}</span>
                    <small>{group.entries.length} version{group.entries.length === 1 ? "" : "s"}</small>
                  </summary>
                  <div className="history-date-entries">
              {group.entries.map((entry) => (
                <article className="history-entry" key={entry.id}>
                  <div className="history-entry-marker" />
                  <div className="history-entry-copy">
                    <strong>{entry.id === historyEntries[0]?.id ? "Current version" : entry.summary}</strong>
                    <time dateTime={entry.timestamp}>
                      {new Date(entry.timestamp).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </time>
                    {entry.id === historyEntries[0]?.id ? <small>{entry.summary}</small> : null}
                    <small>{entry.nodes.length} components Â· {entry.edges.length} connections</small>
                  </div>
                  {entry.id !== historyEntries[0]?.id ? (
                    <button onClick={() => restoreHistoryEntry(entry)} title="Restore this version">
                      <RotateCcw size={14} /> Restore
                    </button>
                  ) : null}
                </article>
              ))}
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="history-empty">
              <HistoryIcon size={22} />
              <strong>No saved versions yet</strong>
              <p>Make a diagram change and pause briefly to create the first version.</p>
            </div>
          )}
        </div>
      </aside>

      {animationMode === "presentation" && (
        <div className="presentation-bar">
          <span className="presentation-bar-label">
            Presentation Mode — Step {currentStepIndex + 1} of {activeSequence?.steps.length ?? 0}
            {activeSequence && currentStepIndex >= 0 && currentStepIndex < activeSequence.steps.length ? (
              <> &mdash; {activeSequence.steps[currentStepIndex].elementIds.map((eid) => {
                const n = nodes.find((nd) => nd.id === eid);
                const ed = edges.find((eg) => eg.id === eid);
                return n ? n.data.label : ed ? `Connection: ${ed.source} → ${ed.target}` : eid;
              }).join(", ")}</>
            ) : null}
          </span>
          <button className="button secondary" onClick={stopPlayback} title="Stop presentation (Esc)">
            <Square size={14} /> <span className="button-label">Stop</span>
          </button>
        </div>
      )}
      <section className="canvas-wrap" aria-label="CollieAI architecture canvas">
        <div className="canvas-mode-tools" role="toolbar" aria-label="Canvas interaction mode">
          <button
            className={canvasMode === "select" ? "is-active" : ""}
            type="button"
            onClick={() => setCanvasMode("select")}
            aria-pressed={canvasMode === "select"}
            title="Select mode — drag on the canvas to select multiple components"
          >
            <MousePointer2 size={17} />
            <span>Select mode</span>
          </button>
          <button
            className={canvasMode === "move" ? "is-active" : ""}
            type="button"
            onClick={() => setCanvasMode("move")}
            aria-pressed={canvasMode === "move"}
            title="Move mode — drag to pan the canvas"
          >
            <Hand size={17} />
            <span>Move mode</span>
          </button>
        </div>
        <ReactFlow
          nodes={renderedNodes}
          edges={renderedEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={animationMode === "presentation" ? () => {} : onNodesChange}
          onNodeDrag={(_, node) => {
            updateDraggedCommentPosition(node);
            setAlignmentGuides(findAlignmentGuides(node));
          }}
          onNodeDragStop={(_, node) => {
            updateDraggedCommentPosition(node, true);
            setAlignmentGuides([]);
          }}
          onMove={scheduleOpenCommentPopupPositionUpdate}
          onNodesDelete={(deletedNodes) => {
            if (animationMode === "presentation") return;
            if (deletedNodes.some((node) => node.data.shape === "legend")) {
              const deletedIds = new Set(deletedNodes.map((node) => node.id));
              setNodes((current) =>
                synchronizeLegendKey(current.filter((node) => !deletedIds.has(node.id))),
              );
            }
          }}
          onEdgesChange={animationMode === "presentation" ? () => {} : onEdgesChange}
          onConnect={animationMode === "presentation" ? () => {} : onConnect}
          connectionMode={ConnectionMode.Loose}
          isValidConnection={isValidConnection}
          nodesDraggable={animationMode !== "presentation" && (!drawPresentationOpen ? canvasMode === "select" : presentationInteraction === "select")}
          nodesFocusable={animationMode !== "presentation" && (!drawPresentationOpen || presentationInteraction === "select")}
          elementsSelectable={animationMode !== "presentation" && (!drawPresentationOpen || presentationInteraction === "select")}
          panOnDrag={!drawPresentationOpen ? canvasMode === "move" : presentationInteraction === "move"}
          selectionOnDrag={!drawPresentationOpen ? canvasMode === "select" : presentationInteraction === "select"}
          selectionMode={SelectionMode.Partial}
          onNodeClick={(_, node) => {
            if (animationMode === "presentation") return;
            if (node.data.shape === "comment" && node.data.commentId) {
              setSelectedCommentId(node.data.commentId);
              setCommentThread({ id: node.data.commentId, position: { x: node.position.x + 34, y: node.position.y + 34 } });
              setSelectedId(null);
              setSelectedEdgeId(null);
              return;
            }
            if (animationOpen && activeSequence) {
              addCustomFlowNode(node.id);
              return;
            }
            setSelectedId(node.id);
            setSelectedEdgeId(null);
            setInspectorOpen(node.data.shape !== "text");
          }}
          onEdgeClick={(_, edgeItem) => {
            if (animationMode === "presentation") return;
            if (animationOpen && activeSequence) {
              tryAddElementToSequence(edgeItem.id);
              return;
            }
            setSelectedEdgeId(edgeItem.id);
            setSelectedId(null);
            setInspectorOpen(true);
          }}
          onPaneClick={(event) => {
            if (animationMode === "presentation") return;
            if (commentPlacementMode) {
              setCommentComposer({
                position: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
                screenX: event.clientX,
                screenY: event.clientY,
              });
              setCommentPlacementMode(false);
              setSelectedId(null);
              setSelectedEdgeId(null);
              return;
            }
            if (textPlacementMode) {
              addTextNode(screenToFlowPosition({ x: event.clientX, y: event.clientY }), true);
              return;
            }
            setSelectedId(null);
            setSelectedEdgeId(null);
          }}
          onNodeDoubleClick={(_, node) => {
            if (node.data.shape !== "text" || animationMode === "presentation") return;
            setNodes((items) => items.map((item) =>
              item.id === node.id ? { ...item, data: { ...item.data, editing: true } } : item,
            ));
          }}
           className={`${commentPlacementMode ? "comment-placement-active" : textPlacementMode ? "text-placement-active" : ""} ${drawPresentationOpen ? `presentation-${presentationInteraction}-mode` : canvasMode === "move" ? "canvas-move-mode" : "canvas-select-mode"}`}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          minZoom={0.01}
          maxZoom={2.5}
          elevateNodesOnSelect={false}
          deleteKeyCode={animationMode === "presentation" ? [] : ["Backspace", "Delete"]}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="#cbd5e1" />
          <ViewportPortal>
            {alignmentGuides.map((guide) => (
              <div
                aria-hidden="true"
                className={`alignment-guide alignment-guide-${guide.axis === "x" ? "vertical" : "horizontal"}`}
                key={guide.axis}
                style={guide.axis === "x"
                  ? { left: guide.position, top: guide.start, height: guide.end - guide.start }
                  : { left: guide.start, top: guide.position, width: guide.end - guide.start }}
              />
            ))}
          </ViewportPortal>
          <MiniMap
            position="bottom-left"
            pannable
            zoomable
            nodeColor={(node) => {
              const data = node.data as ArchitectureNodeData;
              if (data.shape === "legend") return data.legendColor ?? "#0ea5c6";
              if (data.shape === "legend-key") return "#334155";
              if (data.legendColor) return data.legendColor;
              const tone = data.tone;
              const toneColors: Record<NodeTone, string> = {
                cyan: "#21b6d7", violet: "#8b5cf6", amber: "#f59e0b",
                emerald: "#22a56f", slate: "#64748b", rose: "#e35d7c", black: "#111827",
              };
              return toneColors[tone];
            }}
            maskColor="rgba(241,245,249,.72)"
          />
          <Controls showInteractive={false} />
          {!nodes.some((node) => node.data.shape === "legend-key") && <Panel position="bottom-center" className="legend">
            <span><i className="legend-swatch cyan" /> Application & services</span>
            <span><i className="legend-swatch violet" /> Intelligence</span>
            <span><i className="legend-swatch amber" /> Decisions</span>
            <span><i className="legend-swatch emerald" /> Outcomes</span>
          </Panel>}
        </ReactFlow>
        {/* ── Multi-select floating action bar ─────────────────────────── */}
        {(() => {
          if (animationMode === "presentation" || drawPresentationOpen) return null;
          const marqueeSelected = nodes.filter(
            (node) => node.selected && !["comment"].includes(node.data.shape),
          );
          if (marqueeSelected.length < 2) return null;
          const groupId = marqueeSelected[0]?.parentId;
          const allInSameGroup = groupId && marqueeSelected.every((node) => node.parentId === groupId);
          const groupNode = allInSameGroup ? nodes.find((node) => node.id === groupId && node.data.shape === "group") : null;
          return (
            <div className="multi-select-bar" role="toolbar" aria-label="Multi-select actions">
              <span className="multi-select-count">
                <Layers3 size={14} />
                {marqueeSelected.length} selected
              </span>
              <div className="multi-select-divider" />
              <button
                className="multi-select-action"
                onClick={groupNodes}
                title="Group selected nodes (Ctrl+G)"
              >
                Group <kbd>Ctrl+G</kbd>
              </button>
              {groupNode ? (
                <button
                  className="multi-select-action multi-select-action-ungroup"
                  onClick={() => ungroupNodes(groupNode.id)}
                  title="Ungroup (Ctrl+Shift+G)"
                >
                  Ungroup <kbd>Ctrl+⇧+G</kbd>
                </button>
              ) : null}
            </div>
          );
        })()}
        {(drawPresentationOpen || annotationStrokes.length > 0) ? (
          <svg
            className={`presentation-annotation-layer ${drawPresentationOpen && presentationInteraction === "draw" ? "is-drawing" : ""}`}
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            onPointerDown={startAnnotationStroke}
            onPointerMove={continueAnnotationStroke}
            onPointerUp={stopAnnotationStroke}
            onPointerCancel={stopAnnotationStroke}
          >
            {annotationStrokes.map((stroke) => (
              <polyline
                key={stroke.id}
                points={stroke.points.map((point) => `${point.x},${point.y}`).join(" ")}
                fill="none"
                stroke={stroke.color}
                strokeWidth={stroke.thickness}
                strokeOpacity={stroke.opacity}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                style={stroke.tool === "highlighter" ? { mixBlendMode: "multiply" } : undefined}
              />
            ))}
          </svg>
        ) : null}
        {drawPresentationOpen ? (
          <>
            <nav className="presentation-mode-toolbar" aria-label="Presentation tools">
              <button className={presentationInteraction === "draw" ? "active" : ""} onClick={() => { setCommentPlacementMode(false); setPresentationInteraction("draw"); setDrawToolboxOpen((open) => presentationInteraction === "draw" ? !open : true); }} title="Draw"><Pencil size={19} /><span>Draw</span></button>
              <button className={presentationInteraction === "comment" ? "active" : ""} onClick={() => { setPresentationInteraction("comment"); setDrawToolboxOpen(false); setCommentPlacementMode(true); }} title="Comment"><MessageCircle size={19} /><span>Comment</span></button>
              <button className={presentationInteraction === "move" ? "active" : ""} onClick={() => { setPresentationInteraction("move"); setDrawToolboxOpen(false); setCommentPlacementMode(false); }} title="Move"><Hand size={19} /><span>Move</span></button>
              <button className={presentationInteraction === "select" ? "active" : ""} onClick={() => { setPresentationInteraction("select"); setDrawToolboxOpen(false); setCommentPlacementMode(false); }} title="Select"><MousePointer2 size={19} /><span>Select</span></button>
            </nav>
            {drawToolboxOpen && presentationInteraction === "draw" ? (
              <aside className="annotation-toolbox" aria-label="Drawing tools">
                <div className="annotation-tool-list">
                  <button className={annotationTool === "pen" ? "active" : ""} onClick={() => setAnnotationTool("pen")} title="Pen"><Pencil size={19} /></button>
                  <button className={annotationTool === "highlighter" ? "active" : ""} onClick={() => setAnnotationTool("highlighter")} title="Highlighter"><Highlighter size={19} /></button>
                  <button className={annotationTool === "eraser" ? "active" : ""} onClick={() => setAnnotationTool("eraser")} title="Eraser"><Eraser size={19} /></button>
                </div>
                <div className="annotation-settings">
                  <header><strong>{annotationTool === "pen" ? "Pen" : annotationTool === "highlighter" ? "Highlighter" : "Eraser"}</strong><button onClick={() => setDrawToolboxOpen(false)} aria-label="Close drawing tools"><X size={16} /></button></header>
                  <label>
                    <span>Thickness <b>{annotationTool === "eraser" ? eraserThickness : activeAnnotationConfig?.thickness}</b></span>
                    <input type="range" min={annotationTool === "pen" ? 1 : 6} max={annotationTool === "eraser" ? 60 : 40} value={annotationTool === "eraser" ? eraserThickness : activeAnnotationConfig?.thickness} onChange={(event) => {
                      const value = Number(event.target.value);
                      if (annotationTool === "eraser") setEraserThickness(value);
                      else setAnnotationConfig((current) => ({ ...current, [annotationTool]: { ...current[annotationTool], thickness: value } }));
                    }} />
                  </label>
                  {activeAnnotationConfig ? (
                    <>
                      <label>
                        <span>Opacity <b>{Math.round(activeAnnotationConfig.opacity * 100)}%</b></span>
                        <input type="range" min="10" max="100" value={Math.round(activeAnnotationConfig.opacity * 100)} onChange={(event) => setAnnotationConfig((current) => ({ ...current, [annotationTool]: { ...current[annotationTool], opacity: Number(event.target.value) / 100 } }))} />
                      </label>
                      <fieldset><legend>{annotationTool === "highlighter" ? "Highlight color" : "Color"}</legend><div className="annotation-color-grid">{ANNOTATION_COLORS.map((color) => <button key={color} className={activeAnnotationConfig.color === color ? "active" : ""} style={{ background: color }} onClick={() => setAnnotationConfig((current) => ({ ...current, [annotationTool]: { ...current[annotationTool], color } }))} aria-label={`Use ${color}`} />)}</div></fieldset>
                      <label className="annotation-custom-color"><span>Custom color</span><input type="color" value={activeAnnotationConfig.color} onChange={(event) => setAnnotationConfig((current) => ({ ...current, [annotationTool]: { ...current[annotationTool], color: event.target.value } }))} /></label>
                    </>
                  ) : <p className="eraser-help">Drag across any annotation to erase the complete stroke.</p>}
                </div>
              </aside>
            ) : null}
            <div className="presentation-stop-controls"><button onClick={() => setStopPresentationConfirm(true)}><Square size={14} /> Stop</button></div>
          </>
        ) : null}
        {stopPresentationConfirm ? (
          <div className="annotation-stop-backdrop">
            <section className="annotation-stop-dialog" role="dialog" aria-modal="true" aria-labelledby="annotation-stop-title">
              <CircleHelp size={20} />
              <div><strong id="annotation-stop-title">Keep your presentation annotations?</strong><p>Choose Yes to keep the drawing on the canvas, or No to discard everything drawn during this presentation.</p></div>
              <footer><button onClick={() => void finishDrawPresentation(false)}>No, discard</button><button className="keep" onClick={() => void finishDrawPresentation(true)}>Yes, keep</button></footer>
            </section>
          </div>
        ) : null}
      </section>

      <aside className={`tools-panel ${(creatorOpen || legendCreatorOpen || textOpen || animationOpen) ? "is-open" : ""}`} aria-label="Diagram tools">
        <div className="tools-panel-tabs">
          <button
            className={`tools-panel-tab canvas-mode-toggle ${canvasMode === "select" ? "active" : ""}`}
            type="button"
            onClick={() => setCanvasMode((mode) => mode === "select" ? "move" : "select")}
            aria-pressed={canvasMode === "select"}
            aria-label={canvasMode === "select" ? "Select mode. Click to switch to move mode" : "Move mode. Click to switch to select mode"}
            title={canvasMode === "select" ? "Select mode: click to switch to Move mode" : "Move mode: click to switch to Select mode"}
          >
            {canvasMode === "select" ? <MousePointer2 size={18} /> : <Hand size={18} />}
            <span>{canvasMode === "select" ? "Select mode" : "Move mode"}</span>
          </button>
          <button
            className={`tools-panel-tab ${creatorOpen ? "active" : ""}`}
            onClick={() => {
              if (creatorOpen) {
                setCreatorOpen(false);
              } else {
                // Every creator session starts without a palette selection. The
                // draft has a default service shape, but that default is not a
                // user choice and must not make any repeated shape tile active.
                setNodeDraft(createNodeDraft());
                setSelectedCreatorOption(null);
                setCreatorOpen(true);
                setLegendCreatorOpen(false);
                setTextOpen(false);
                setTextPlacementMode(false);
                setAnimationOpen(false);
                if (animationMode === "presentation") stopPlayback();
              }
            }}
          >
            <Plus size={18} /> <span>Add node</span>
          </button>
          <button
            className={`tools-panel-tab ${legendCreatorOpen ? "active" : ""}`}
            onClick={() => {
              if (legendCreatorOpen) {
                setLegendCreatorOpen(false);
              } else {
                setLegendCreatorOpen(true);
                setCreatorOpen(false);
                setTextOpen(false);
                setTextPlacementMode(false);
                setAnimationOpen(false);
                if (animationMode === "presentation") stopPlayback();
              }
            }}
          >
            <LayoutDashboard size={18} /> <span>Add legend</span>
          </button>
          <button
            className={`tools-panel-tab ${textOpen || textPlacementMode ? "active" : ""}`}
            title="Place text on the canvas"
            onClick={() => {
              if (textPlacementMode) setTextPlacementMode(false);
              else startTextPlacement();
            }}
            aria-pressed={textPlacementMode}
          >
            <Type size={18} /> <span>Text</span>
          </button>
          <button
            className={`tools-panel-tab ${commentPlacementMode || commentsOpen ? "active" : ""}`}
            title="Add or view comments"
            onClick={() => {
              if (commentPlacementMode || commentsOpen) {
                setCommentPlacementMode(false);
                setCommentsOpen(false);
                setCommentComposer(null);
                setCommentThread(null);
              } else {
                setCommentPlacementMode(true);
                setCommentsOpen(true);
                setCommentComposer(null);
                setCommentThread(null);
                setCreatorOpen(false);
                setLegendCreatorOpen(false);
                setTextOpen(false);
                setTextPlacementMode(false);
                setAnimationOpen(false);
              }
            }}
          >
            <MessageCircle size={18} /> <span>Comments</span>
          </button>
          <button
            className={`tools-panel-tab ${animationOpen ? "active" : ""}`}
            onClick={() => {
              if (animationOpen) {
                setAnimationOpen(false);
                if (animationMode === "presentation") stopPlayback();
              } else {
                setAnimationOpen(true);
                setCreatorOpen(false);
                setLegendCreatorOpen(false);
                setTextOpen(false);
                setTextPlacementMode(false);
              }
            }}
          >
            <List size={18} /> <span>Flow Animation</span>
          </button>
        </div>
        {(creatorOpen || legendCreatorOpen || textOpen || animationOpen) ? (
          <div className="tools-panel-body">
            {creatorOpen && (
              <form
                className="node-creator-form"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-node-title"
                onSubmit={(event) => {
                  event.preventDefault();
                  addNode();
                }}
              >
                <div className="inspector-head">
                  <div>
                    <span>NEW COMPONENT</span>
                    <strong id="create-node-title">Add node to canvas</strong>
                  </div>
                  <button type="button" aria-label="Close node creator" onClick={() => setCreatorOpen(false)}>
                    <X size={18} />
                  </button>
                </div>
                <div className="creator-body">
                  <label>
                    <span>Title</span>
                    <input
                      autoFocus
                      value={nodeDraft.label}
                      onChange={(event) => setNodeDraft({ ...nodeDraft, label: event.target.value })}
                    />
                  </label>
                  <label>
                    <span>Description</span>
                    <textarea
                      rows={2}
                      value={nodeDraft.description}
                      onChange={(event) => setNodeDraft({ ...nodeDraft, description: event.target.value })}
                    />
                  </label>
                  <section className="service-presets creator-drawer">
                    <button className="shape-drawer-heading" type="button" onClick={() => setOpenShapeSections((current) => ({ ...current, services: !current.services }))} aria-expanded={openShapeSections.services}>
                      <span>Services</span><ChevronDown size={15} />
                    </button>
                    {openShapeSections.services ? <div className="service-preset-grid">
                      {servicePresets.map((service) => {
                        const optionId = `service:${service.label}`;
                        const previousServiceLabel = selectedCreatorOption?.startsWith("service:")
                          ? selectedCreatorOption.slice("service:".length)
                          : null;
                        return <button
                          type="button"
                          key={service.label}
                          title={service.label}
                          aria-label={`Use ${service.label} service preset`}
                          aria-pressed={selectedCreatorOption === optionId}
                          className={selectedCreatorOption === optionId ? "active" : ""}
                          onClick={() => {
                            setSelectedCreatorOption(optionId);
                            setNodeDraft((current) => ({
                              ...current,
                              label: current.label === "New Service" || current.label === previousServiceLabel ? service.label : current.label,
                              shape: "service",
                              icon: service.icon,
                              tone: service.tone,
                              serviceLogo: service.logo,
                              serviceSymbol: service.kind,
                              componentCategory: "service",
                              hideIcon: false,
                              legendColor: undefined,
                            }));
                          }}
                        >
                          {service.logo ? (
                            <img className="service-preset-logo" src={service.logo} alt="" />
                          ) : service.kind === "mobile" ? (
                            <Smartphone className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "user" ? (
                            <UserRound className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "computer" ? (
                            <Monitor className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "server" ? (
                            <Server className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "security" ? (
                            <LockKeyhole className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "cloud" ? (
                            <Cloud className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "domain" ? (
                            <Globe2 className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "auth" ? (
                            <UserRoundCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "protection" ? (
                            <ShieldCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "ai" ? (
                            <BrainCircuit className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "cashflow" ? (
                            <Banknote className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "business-permit" ? (
                            <FileText className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "business-owner" ? (
                            <BriefcaseBusiness className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "scoring" ? (
                            <ChartNoAxesCombined className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "levels" ? (
                            <Layers3 className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "analytics" ? (
                            <ChartPie className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "confidence-up" ? (
                            <TrendingUp className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "current-access" ? (
                            <KeyRound className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "fraud" ? (
                            <ShieldAlert className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "received-guidance" ? (
                            <MessageCircleCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "process" ? (
                            <Workflow className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "financial-organization" ? (
                            <Landmark className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "business-literacy" ? (
                            <BookOpenCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "business-leverage" ? (
                            <TrendingUp className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : service.kind === "resolve-concern" ? (
                            <CircleHelp className="service-preset-symbol" size={20} aria-hidden="true" />
                          ) : (
                            <Database className="service-preset-symbol" size={20} aria-hidden="true" />
                          )}
                        </button>;
                      })}
                    </div> : null}
                  </section>
                  <div className="shape-picker-fieldset">
                    <div className="shape-drawer">
                      {shapeDrawerSections.map((section) => {
                        const isOpen = openShapeSections[section.id];
                        return (
                          <section className="shape-drawer-section" key={section.id}>
                            <button
                              className="shape-drawer-heading"
                              type="button"
                              onClick={() => setOpenShapeSections((current) => ({ ...current, [section.id]: !current[section.id] }))}
                              aria-expanded={isOpen}
                            >
                              <span>{section.label}</span>
                              <ChevronDown size={15} />
                            </button>
                            {isOpen ? (
                              <div className="shape-drawer-grid">
                                {section.shapes.map((shape) => {
                                  const option = shapeOptions.find((item) => item.value === shape)!;
                                  return (
                                    <button
                                      type="button"
                                      key={shape}
                                      title={option.label}
                                      aria-label={option.label}
                                      className={`shape-drawer-option ${selectedCreatorOption === `shape:${section.id}:${shape}` ? "active" : ""}`}
                                      aria-pressed={selectedCreatorOption === `shape:${section.id}:${shape}`}
                                      onClick={() => {
                                        setSelectedCreatorOption(`shape:${section.id}:${shape}`);
                                        setNodeDraft((current) => ({
                                          ...current,
                                          label: current.label === "New Service"
                                            ? shape === "database" ? "New Table" : shape === "fishbone-template" ? "Effect" : shape === "fishbone-branch" ? "Cause Branch" : shape === "fishbone-circle" ? "Category" : current.label
                                            : current.label,
                                          description: shape === "database" ? "" : current.description,
                                          shape,
                                          icon: defaultIconForShape(shape),
                                          serviceLogo: undefined,
                                          serviceSymbol: undefined,
                                          componentCategory: section.id === "erd" ? "erd" : section.id === "flowchart" ? "flowchart" : section.id === "fishbone" ? "fishbone" : "shape",
                                          hideIcon: section.id !== "flowchart",
                                          fishboneLineCount: shape === "fishbone-branch" || shape === "fishbone-template" ? (current.fishboneLineCount ?? 3) : undefined,
                                          fishboneLabels: shape === "fishbone-branch" ? (current.fishboneLabels ?? ["Cause 1", "Cause 2", "Cause 3"]) : undefined,
                                          fishboneSide: shape === "fishbone-branch" ? (current.fishboneSide ?? "top") : undefined,
                                          fishboneCircleIconMode: shape === "fishbone-circle" ? (current.fishboneCircleIconMode ?? false) : undefined,
                                          fishboneCircleTextSize: shape === "fishbone-circle" ? (current.fishboneCircleTextSize ?? 10) : undefined,
                                          fishboneCircleTextBold: shape === "fishbone-circle" ? (current.fishboneCircleTextBold ?? true) : undefined,
                                          fishboneCategoryCount: shape === "fishbone-template" ? (current.fishboneCategoryCount ?? 6) : undefined,
                                          fishboneEndMarker: shape === "fishbone-branch" || shape === "fishbone-template" ? (current.fishboneEndMarker ?? "arrow") : undefined,
                                          fishboneLineLengths: shape === "fishbone-branch" ? (current.fishboneLineLengths ?? [100, 100, 100]) : undefined,
                                          fishboneLabelSizes: shape === "fishbone-branch" ? (current.fishboneLabelSizes ?? [11, 11, 11]) : undefined,
                                          fishboneTextSize: shape === "fishbone-branch" ? (current.fishboneTextSize ?? 11) : undefined,
                                        }));
                                      }}
                                    >
                                      <ShapeOutlinePreview shape={shape} className="shape-outline-preview" />
                                    </button>
                                  );
                                })}
                              </div>
                            ) : null}
                          </section>
                        );
                      })}
                    </div>
                  </div>
                  {nodeDraft.shape === "fishbone-template" ? <fieldset className="fishbone-creator-controls">
                    <legend>Complete fishbone</legend>
                    <label><span>Number of categories</span><select value={nodeDraft.fishboneCategoryCount ?? 6} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneCategoryCount: Number(event.target.value) })}>{[2, 3, 4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count}</option>)}</select></label>
                    <label><span>Causes per category</span><select value={nodeDraft.fishboneLineCount ?? 3} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneLineCount: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count}</option>)}</select></label>
                    <label><span>Cause endpoint</span><select value={nodeDraft.fishboneEndMarker ?? "arrow"} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneEndMarker: event.target.value as "arrow" | "circle" })}><option value="arrow">Arrow</option><option value="circle">Circle</option></select></label>
                    <small>Creates a complete editable diagram with alternating branches, category circles, a main spine, and an effect.</small>
                  </fieldset> : null}
                  {nodeDraft.shape === "fishbone-branch" ? <fieldset className="fishbone-creator-controls">
                    <legend>Cause branch</legend>
                    <label><span>Number of cause lines</span><select value={nodeDraft.fishboneLineCount ?? 3} onChange={(event) => {
                      const count = Number(event.target.value);
                      setNodeDraft({
                        ...nodeDraft,
                        fishboneLineCount: count,
                        fishboneLabels: Array.from({ length: count }, (_, index) => nodeDraft.fishboneLabels?.[index] ?? `Cause ${index + 1}`),
                        fishboneLineLengths: Array.from({ length: count }, (_, index) => nodeDraft.fishboneLineLengths?.[index] ?? 100),
                        fishboneLabelSizes: Array.from({ length: count }, (_, index) => nodeDraft.fishboneLabelSizes?.[index] ?? 11),
                      });
                    }}>{[1, 2, 3, 4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count}</option>)}</select></label>
                    <label><span>Branch position</span><select value={nodeDraft.fishboneSide ?? "top"} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneSide: event.target.value as "top" | "bottom" })}><option value="top">Above main spine</option><option value="bottom">Below main spine</option></select></label>
                    <label><span>Line endpoint</span><select value={nodeDraft.fishboneEndMarker ?? "arrow"} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneEndMarker: event.target.value as "arrow" | "circle" })}><option value="arrow">Arrow</option><option value="circle">Circle</option></select></label>
                    <label><span>Cause text size (px)</span><input type="number" min="8" max="128" placeholder="11" value={nodeDraft.fishboneTextSize || ""} onFocus={(event) => event.target.select()} onChange={(event) => { const raw = event.target.value; if (raw === "") { setNodeDraft({ ...nodeDraft, fishboneTextSize: 0 }); return; } const parsed = parseInt(raw, 10); if (!Number.isNaN(parsed)) setNodeDraft({ ...nodeDraft, fishboneTextSize: Math.min(128, Math.max(0, parsed)) }); }} onBlur={(event) => { const parsed = parseInt(event.target.value, 10); setNodeDraft({ ...nodeDraft, fishboneTextSize: Number.isNaN(parsed) || parsed < 8 ? 11 : Math.min(128, parsed) }); }} /></label>
                    <label className="description-toggle inspector-apply-toggle"><span><strong>Link all line lengths</strong><small>Adjusting one length updates every cause line.</small></span><input type="checkbox" checked={linkFishboneLineLengths} onChange={(event) => setLinkFishboneLineLengths(event.target.checked)} /><i aria-hidden="true" /></label>
                    <div className="fishbone-label-fields">
                      {Array.from({ length: nodeDraft.fishboneLineCount ?? 3 }, (_, index) => <div className="fishbone-line-editor" key={index}>
                        <label><span>Line {index + 1}</span><input value={nodeDraft.fishboneLabels?.[index] ?? ""} placeholder={`Cause ${index + 1}`} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneLabels: Array.from({ length: nodeDraft.fishboneLineCount ?? 3 }, (__, labelIndex) => labelIndex === index ? event.target.value : (nodeDraft.fishboneLabels?.[labelIndex] ?? `Cause ${labelIndex + 1}`)) })} /></label>
                        <label className="fishbone-line-length"><span>Length</span><input type="range" min="0" max="100" value={nodeDraft.fishboneLineLengths?.[index] ?? 100} onChange={(event) => { const length = Number(event.target.value); setNodeDraft({ ...nodeDraft, fishboneLineLengths: Array.from({ length: nodeDraft.fishboneLineCount ?? 3 }, (__, lineIndex) => linkFishboneLineLengths || lineIndex === index ? length : (nodeDraft.fishboneLineLengths?.[lineIndex] ?? 100)) }); }} /><output>{nodeDraft.fishboneLineLengths?.[index] ?? 100}%</output></label>
                      </div>)}
                    </div>
                  </fieldset> : null}
                  {nodeDraft.shape === "fishbone-circle" ? <fieldset className="fishbone-creator-controls">
                    <legend>Category circle</legend>
                    <label><span>Category text size (px)</span><input type="number" min="8" max="128" placeholder="10" value={nodeDraft.fishboneCircleTextSize || ""} onFocus={(event) => event.target.select()} onChange={(event) => { const raw = event.target.value; if (raw === "") { setNodeDraft({ ...nodeDraft, fishboneCircleTextSize: 0 }); return; } const parsed = parseInt(raw, 10); if (!Number.isNaN(parsed)) setNodeDraft({ ...nodeDraft, fishboneCircleTextSize: Math.min(128, Math.max(0, parsed)) }); }} onBlur={(event) => { const parsed = parseInt(event.target.value, 10); setNodeDraft({ ...nodeDraft, fishboneCircleTextSize: Number.isNaN(parsed) || parsed < 8 ? 10 : Math.min(128, parsed) }); }} /></label>
                    <label className="description-toggle inspector-apply-toggle"><span><strong>Bold category text</strong><small>Applies inside or beside the circle.</small></span><input type="checkbox" checked={nodeDraft.fishboneCircleTextBold !== false} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneCircleTextBold: event.target.checked })} /><i aria-hidden="true" /></label>
                    <label className="description-toggle inspector-apply-toggle"><span><strong>Use a Fishbone icon</strong><small>Places the title beside the circle.</small></span><input type="checkbox" checked={Boolean(nodeDraft.fishboneCircleIconMode)} onChange={(event) => setNodeDraft({ ...nodeDraft, fishboneCircleIconMode: event.target.checked, icon: event.target.checked ? (fishboneIconOptions.some((option) => option.value === nodeDraft.icon) ? nodeDraft.icon : fishboneIconOptions[0].value) : nodeDraft.icon, hideIcon: !event.target.checked })} /><i aria-hidden="true" /></label>
                    {nodeDraft.fishboneCircleIconMode ? <div className="fishbone-icon-picker option-grid icon-grid" aria-label="Fishbone category icons">
                      {fishboneIconOptions.map((option) => {
                        const FishboneIcon = iconMap[option.value];
                        return <button type="button" key={option.value} title={option.label} aria-label={option.label} className={nodeDraft.icon === option.value ? "active" : ""} onClick={() => setNodeDraft({ ...nodeDraft, icon: option.value })}><FishboneIcon size={18} /></button>;
                      })}
                    </div> : null}
                  </fieldset> : null}
                  {nodeDraft.componentCategory === "flowchart" ? <section className="icon-picker-drawer creator-drawer">
                    <button className="shape-drawer-heading" type="button" onClick={() => setOpenShapeSections((current) => ({ ...current, icons: !current.icons }))} aria-expanded={openShapeSections.icons}>
                      <span>Icon</span><small>{nodeDraft.hideIcon ? "None" : iconOptions.find((option) => option.value === nodeDraft.icon)?.label}</small><ChevronDown size={15} />
                    </button>
                    {openShapeSections.icons ? <div className="option-grid icon-grid">
                      <button type="button" className={nodeDraft.hideIcon ? "active icon-none-option" : "icon-none-option"} title="No icon" aria-label="No icon" onClick={() => setNodeDraft({ ...nodeDraft, hideIcon: true })}><X size={18} /></button>
                      {iconOptions.map((option) => {
                        const Icon = iconMap[option.value];
                        return (
                          <button
                            type="button"
                            key={option.value}
                            title={option.label}
                            className={!nodeDraft.hideIcon && nodeDraft.icon === option.value ? "active" : ""}
                            onClick={() => setNodeDraft({ ...nodeDraft, icon: option.value, hideIcon: false })}
                          >
                            <Icon size={18} />
                          </button>
                        );
                      })}
                    </div> : null}
                  </section> : null}
                  <fieldset>
                    <legend>Color</legend>
                    <div className="tone-row">
                      {(["cyan", "violet", "amber", "emerald", "slate", "rose", "black"] as NodeTone[]).map(
                        (tone) => (
                          <button
                            type="button"
                            key={tone}
                            className={`tone-button ${tone} ${!nodeDraft.legendColor && nodeDraft.tone === tone ? "active" : ""}`}
                            aria-label={`${tone} color`}
                            onClick={() => setNodeDraft({ ...nodeDraft, tone, legendColor: undefined })}
                          />
                        ),
                      )}
                      <label className={`tone-custom-button ${nodeDraft.legendColor ? "active" : ""}`} title="Custom color">
                        <input type="color" value={nodeDraft.legendColor ?? "#0ea5c6"} onChange={(event) => setNodeDraft({ ...nodeDraft, legendColor: event.target.value })} />
                        <Plus size={14} />
                      </label>
                    </div>
                  </fieldset>
                </div>
                <footer className="node-creator-footer">
                  <button className="create-node-submit" type="submit" disabled={!nodeDraft.label.trim()}>
                    <Plus size={16} />
                    Add to current view
                  </button>
                </footer>
              </form>
            )}
            {legendCreatorOpen && (
              <form
                className="legend-creator-form"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-legend-title"
                onSubmit={(event) => {
                  event.preventDefault();
                  addLegendArea();
                }}
              >
                <div className="inspector-head">
                  <div>
                    <span>NEW MAP AREA</span>
                    <strong id="create-legend-title">Create a draggable legend</strong>
                  </div>
                  <button
                    type="button"
                    aria-label="Close legend creator"
                    onClick={() => setLegendCreatorOpen(false)}
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="creator-body">
                  <label>
                    <span>Legend label</span>
                    <input
                      autoFocus
                      value={legendDraft.label}
                      placeholder="Example: User, Backend, AI services"
                      onChange={(event) =>
                        setLegendDraft({ ...legendDraft, label: event.target.value })
                      }
                    />
                  </label>
                  <div className="legend-appearance-grid">
                    <label className="legend-color-control">
                      <span>Area color</span>
                      <div>
                        <input
                          type="color"
                          value={legendDraft.color}
                          onChange={(event) =>
                            setLegendDraft({ ...legendDraft, color: event.target.value })
                          }
                        />
                        <output>{legendDraft.color}</output>
                      </div>
                    </label>
                    <label className="line-label-size">
                      <span>Transparency</span>
                      <div>
                        <input
                          type="range"
                          min="0.04"
                          max="0.32"
                          step="0.02"
                          value={legendDraft.opacity}
                          onChange={(event) =>
                            setLegendDraft({
                              ...legendDraft,
                              opacity: Number(event.target.value),
                            })
                          }
                        />
                        <output>{Math.round(legendDraft.opacity * 100)}%</output>
                      </div>
                    </label>
                  </div>
                  <fieldset>
                    <legend>Select components inside this legend</legend>
                    <div className="legend-member-filter" role="group" aria-label="Filter components by shape">
                      <span>Filter by shape</span>
                      <div className="legend-shape-filter-options">
                        <button type="button" className={legendShapeFilter === "all" ? "active" : ""} onClick={() => setLegendShapeFilter("all")}>All</button>
                        {Array.from(new Set(componentNodes.map((node) => node.data.shape))).map((shape) => (
                          <button type="button" key={shape} title={shape.replace("-", " ")} aria-label={shape.replace("-", " ")} className={legendShapeFilter === shape ? "active" : ""} onClick={() => setLegendShapeFilter(shape)}>
                            <ShapeOutlinePreview shape={shape} className="legend-shape-filter-icon" />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="legend-member-list legend-member-create-list">
                      {componentNodes.filter((node) => legendShapeFilter === "all" || node.data.shape === legendShapeFilter).length ? (
                        componentNodes.filter((node) => legendShapeFilter === "all" || node.data.shape === legendShapeFilter).map((node) => {
                          const checked = legendDraft.nodeIds.includes(node.id);
                          const ShapeIcon = iconMap[node.data.icon] ?? Server;
                          return (
                            <label key={node.id} className="legend-member-option">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setLegendDraft({
                                    ...legendDraft,
                                    nodeIds: checked
                                      ? legendDraft.nodeIds.filter((id) => id !== node.id)
                                      : [...legendDraft.nodeIds, node.id],
                                  })
                                }
                              />
                              <span className="legend-member-preview" data-shape={node.data.shape} style={{ "--preview-color": node.data.legendColor ?? (node.data.tone === "violet" ? "#8b5cf6" : node.data.tone === "amber" ? "#f59e0b" : node.data.tone === "emerald" ? "#10b981" : "#0ea5c6") } as CSSProperties}>
                                <ShapeIcon size={15} aria-hidden="true" />
                              </span>
                              <span className="legend-member-name">
                                <strong>{node.data.label}</strong>
                                <small>{node.data.shape.replace("-", " ")}</small>
                              </span>
                            </label>
                          );
                        })
                      ) : (
                        <p className="legend-empty-state">No components match this shape filter.</p>
                      )}
                    </div>
                  </fieldset>
                  <div className="legend-selection-summary">
                    <LayoutDashboard size={16} />
                    <span>
                      {legendDraft.nodeIds.length
                        ? `${legendDraft.nodeIds.length} components selected`
                        : "Select at least one component"}
                    </span>
                  </div>
                  <button
                    className="create-node-submit"
                    type="submit"
                    disabled={!legendDraft.label.trim() || legendDraft.nodeIds.length === 0}
                  >
                    <Plus size={16} />
                    Create legend area
                  </button>
                </div>
              </form>
            )}
            {textOpen && (
              <form
                className="creator-body"
                onSubmit={(event) => { event.preventDefault(); addTextNode(); }}
              >
                <div className="inspector-head">
                  <div><span>ANNOTATION</span><strong>Add text to canvas</strong></div>
                  <button type="button" aria-label="Close text creator" onClick={() => setTextOpen(false)}><X size={18} /></button>
                </div>
                <label>
                  <span>Text content</span>
                  <textarea
                    autoFocus
                    rows={3}
                    value={textDraft.label}
                    placeholder="Type your annotation…"
                    onChange={(event) => setTextDraft({ ...textDraft, label: event.target.value })}
                  />
                </label>
                <label>
                  <span>Font size (px)</span>
                  <input
                    type="number"
                    min="6"
                    max="128"
                    placeholder="16"
                    value={textDraft.titleSize || ""}
                    onFocus={(event) => event.target.select()}
                    onChange={(event) => {
                      const raw = event.target.value;
                      if (raw === "") {
                        setTextDraft({ ...textDraft, titleSize: 0 });
                        return;
                      }
                      const parsed = parseInt(raw, 10);
                      if (!Number.isNaN(parsed)) {
                        setTextDraft({ ...textDraft, titleSize: Math.min(128, Math.max(0, parsed)) });
                      }
                    }}
                    onBlur={(event) => {
                      const parsed = parseInt(event.target.value, 10);
                      setTextDraft({ ...textDraft, titleSize: Number.isNaN(parsed) || parsed < 6 ? 16 : Math.min(128, parsed) });
                    }}
                  />
                </label>
                <fieldset>
                  <legend>Text color</legend>
                  <div className="legend-color-control">
                    <div>
                      <input
                        type="color"
                        value={textDraft.legendColor ?? "#334155"}
                        onChange={(event) => setTextDraft({ ...textDraft, legendColor: event.target.value })}
                      />
                      <output>{textDraft.legendColor ?? "#334155"}</output>
                    </div>
                  </div>
                </fieldset>
                <div className="tone-row">
                  {(["cyan", "violet", "amber", "emerald", "slate", "rose"] as NodeTone[]).map(
                    (tone) => (
                      <button type="button" key={tone} className={`tone-swatch tone-${tone} ${textDraft.tone === tone ? "active" : ""}`} title={tone} onClick={() => setTextDraft({ ...textDraft, tone })} aria-label={`Color ${tone}`} />
                    )
                  )}
                </div>
                <button className="create-node-submit" type="submit" disabled={!textDraft.label.trim()}>
                  <Type size={16} /> Add text to canvas
                </button>
              </form>
            )}
            {animationOpen && (
              <>
                <div className="inspector-head">
                  <div>
                    <span>FLOW ANIMATION</span>
                    <strong>{activeSequence ? activeSequence.name : "No sequence selected"}</strong>
                  </div>
                  <button aria-label="Close animation panel" onClick={() => { setAnimationOpen(false); if (animationMode === "presentation") stopPlayback(); }}>
                    <X size={18} />
                  </button>
                </div>
                <div className="animation-panel-body">
                  {/* Sequence selector */}
                  <div className="animation-sequence-selector">
                    <select
                      value={activeSequenceId ?? ""}
                      onChange={(e) => {
                        clearAnimationEffects();
                        setActiveSequenceId(e.target.value || null);
                      }}
                      aria-label="Select animation sequence"
                    >
                      {animationSequences.length === 0 && <option value="">No sequences</option>}
                      {animationSequences.map((seq) => (
                        <option key={seq.id} value={seq.id}>{seq.name}</option>
                      ))}
                    </select>
                    <div className="animation-sequence-actions">
                      <button className="button secondary" onClick={createSequence} title="Create new sequence"><Plus size={14} /></button>
                      {activeSequence && (
                        <>
                          <button className="button secondary" onClick={() => duplicateSequence(activeSequence.id)} title="Duplicate sequence"><Copy size={14} /></button>
                          <button className="button secondary" onClick={() => {
                            const name = window.prompt("Rename sequence", activeSequence.name);
                            if (name?.trim()) renameSequence(activeSequence.id, name.trim());
                          }} title="Rename sequence"><FileText size={14} /></button>
                          <button className="button secondary" onClick={() => {
                            if (window.confirm(`Delete "${activeSequence.name}"?`)) deleteSequence(activeSequence.id);
                          }} title="Delete sequence"><Trash2 size={14} /></button>
                        </>
                      )}
                    </div>
                  </div>

                  <section className="guided-flow-builder">
                    <div>
                      <span>GUIDED PATH</span>
                      <strong>Choose each decision outcome</strong>
                      <p>Each diamond follows the selected connection label when the sequence is generated.</p>
                    </div>
                    {decisionNodesWithBranches.length ? (
                      <div className="guided-branch-list">
                        {decisionNodesWithBranches.map((node) => {
                          const outgoing = edges.filter((edgeItem) => edgeItem.source === node.id);
                          const selectedEdgeId = animationBranchChoices[node.id] ?? outgoing[0].id;
                          return (
                            <label key={node.id}>
                              <span>{node.data.label}</span>
                              <select
                                value={selectedEdgeId}
                                onChange={(event) =>
                                  setAnimationBranchChoices((previous) => ({
                                    ...previous,
                                    [node.id]: event.target.value,
                                  }))
                                }
                              >
                                {outgoing.map((edgeItem, index) => (
                                  <option key={edgeItem.id} value={edgeItem.id}>
                                    {edgeItem.label || `Option ${index + 1}`}
                                  </option>
                                ))}
                              </select>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="guided-flow-empty">No branching diamonds are available on this page.</p>
                    )}
                    <button className="guided-flow-create" onClick={buildGuidedSequence}>
                      <Route size={15} /> Generate selected flow
                    </button>
                  </section>

                  {activeSequence && (
                    <>
                      {/* Step list */}
                      <div className="animation-step-list">
                        <div className="animation-step-list-header">
                          <span>Steps ({activeSequence.steps.length})</span>
                          {activeSequence.steps.length > 0 && (
                            <button className="button secondary" onClick={() => {
                              if (window.confirm("Clear all steps?")) {
                                setAnimationSequences((prev) =>
                                  prev.map((s) => s.id === activeSequenceId ? { ...s, steps: [] } : s)
                                );
                                window.setTimeout(persistAnimationData, 0);
                              }
                            }} title="Clear all steps"><Trash2 size={12} /> Clear</button>
                          )}
                        </div>
                        {activeSequence.steps.length === 0 && (
                          <div className="animation-empty">
                            <List size={22} />
                            <strong>No steps yet</strong>
                            <p>Click nodes or connectors on the diagram to add them to this sequence.</p>
                          </div>
                        )}
                        <div className="animation-steps">
                          {activeSequence.steps.map((step, index) => (
                            <div key={step.id} className={`animation-step ${currentStepIndex === index && animationMode === "presentation" ? "is-current" : ""}`}>
                              <div className="animation-step-handle">
                                <span className="animation-step-number">{index + 1}</span>
                              </div>
                              <div className="animation-step-content">
                                <div className="animation-step-elements">
                                  {step.elementIds.map((eid) => {
                                    const n = nodes.find((nd) => nd.id === eid);
                                    const ed = edges.find((eg) => eg.id === eid);
                                    const missing = !n && !ed;
                                    return (
                                      <span key={eid} className={`animation-step-element ${missing ? "is-missing" : ""}`} title={eid}>
                                        {missing ? "⚠ Missing element" : n ? n.data.label : `Connection: ${ed!.source} → ${ed!.target}`}
                                      </span>
                                    );
                                  })}
                                </div>
                                <div className="animation-step-controls">
                                  <div className="animation-step-timing">
                                    <label>
                                      <span>Dur.</span>
                                      <input
                                        type="range"
                                        min="200" max="4000" step="100"
                                        value={step.duration}
                                        onChange={(e) => updateStep(step.id, { duration: Number(e.target.value) })}
                                      />
                                      <output>{(step.duration / 1000).toFixed(1)}s</output>
                                    </label>
                                    <label>
                                      <span>Delay</span>
                                      <input
                                        type="range"
                                        min="0" max="3000" step="100"
                                        value={step.delayAfter}
                                        onChange={(e) => updateStep(step.id, { delayAfter: Number(e.target.value) })}
                                      />
                                      <output>{(step.delayAfter / 1000).toFixed(1)}s</output>
                                    </label>
                                  </div>
                                  <div className="animation-step-actions">
                                    <button className="button secondary" onClick={() => moveStep(step.id, -1)} disabled={index === 0} title="Move up"><SkipBack size={12} /></button>
                                    <button className="button secondary" onClick={() => moveStep(step.id, 1)} disabled={index === activeSequence.steps.length - 1} title="Move down"><SkipForward size={12} /></button>
                                    <button className="button secondary" onClick={() => duplicateStep(step.id)} title="Duplicate step"><Copy size={12} /></button>
                                    <button className="button secondary" onClick={() => removeStep(step.id)} title="Remove step"><X size={12} /></button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Playback controls */}
                      <div className="animation-playback">
                        <div className="animation-playback-main">
                          <button className="button secondary" onClick={previousStep} disabled={currentStepIndex <= 0 || animationPlaying} title="Previous step"><SkipBack size={15} /></button>
                          {animationPaused ? (
                            <button className="button primary" onClick={resumePlayback} title="Resume"><Play size={15} /> <span className="button-label">Resume</span></button>
                          ) : animationPlaying ? (
                            <button className="button primary" onClick={pausePlayback} title="Pause"><Pause size={15} /> <span className="button-label">Pause</span></button>
                          ) : (
                            <button className="button primary" onClick={startPlayback} disabled={activeSequence.steps.length === 0} title="Play"><Play size={15} /> <span className="button-label">Play</span></button>
                          )}
                          <button className="button secondary" onClick={nextStep} disabled={currentStepIndex >= activeSequence.steps.length - 1 || animationPlaying} title="Next step"><SkipForward size={15} /></button>
                          <button className="button secondary" onClick={stopPlayback} disabled={!animationPlaying && !animationPaused} title="Stop"><Square size={15} /></button>
                        </div>
                        <div className="animation-playback-settings">
                          <label className="animation-loop-toggle">
                            <input type="checkbox" checked={activeSequence.loop} onChange={toggleLoop} />
                            <Repeat size={13} />
                            <span>Loop</span>
                          </label>
                          <label className="animation-speed">
                            <span>Speed</span>
                            <select value={activeSequence.playbackSpeed} onChange={(e) => setPlaybackSpeed(Number(e.target.value))}>
                              <option value={0.5}>0.5×</option>
                              <option value={0.75}>0.75×</option>
                              <option value={1}>1×</option>
                              <option value={1.5}>1.5×</option>
                              <option value={2}>2×</option>
                            </select>
                          </label>
                        </div>
                        {currentStepIndex >= 0 && (
                          <div className="animation-progress">
                            Step {currentStepIndex + 1} of {activeSequence.steps.length}
                            {activeSequence.steps[currentStepIndex] && (
                              <> &mdash; {activeSequence.steps[currentStepIndex].elementIds.map((eid) => {
                                const n = nodes.find((nd) => nd.id === eid);
                                const ed = edges.find((eg) => eg.id === eid);
                                return n ? n.data.label : ed ? `${ed.source} → ${ed.target}` : eid;
                              }).join(", ")}</>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                  {!animationSequences.length && (
                    <div className="animation-empty">
                      <List size={22} />
                      <strong>No animation sequences</strong>
                      <p>Create a sequence to get started. Then click nodes and connectors in the order you want them to highlight.</p>
                      <button className="button primary" onClick={createSequence}><Plus size={15} /> Create first sequence</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : null}
      </aside>

      {activeCommentThread && commentThread && commentThreadPopupPosition ? (
        <section
          ref={commentThreadPopupRef}
          className="comment-thread-popup"
          style={commentThreadPopupPosition}
        >
          <header>
            <button type="button" aria-label="Back" onClick={() => setCommentThread(null)}>‹</button>
            <div className="comment-thread-actions">
              <button
                type="button"
                className={activeCommentThread.resolved ? "is-resolved" : ""}
                aria-label={activeCommentThread.resolved ? "Mark comment as unread" : "Mark comment as read"}
                title={activeCommentThread.resolved ? "Mark as unread" : "Mark as read"}
                onClick={() => updateComment(activeCommentThread.id, { resolved: !activeCommentThread.resolved })}
              ><Check size={16} /></button>
              <div className="comment-actions-menu">
                <button type="button" aria-label="Comment actions" aria-expanded={commentActionsOpen} onClick={() => setCommentActionsOpen((open) => !open)}>•••</button>
                {commentActionsOpen ? (
                  <div className="comment-actions-popover" role="menu">
                    <button type="button" role="menuitem" onClick={() => { updateComment(activeCommentThread.id, { resolved: false }); setCommentActionsOpen(false); }}>Mark as unread</button>
                    <button type="button" role="menuitem" className="danger" onClick={() => deleteComment(activeCommentThread.id)}>Delete comment</button>
                  </div>
                ) : null}
              </div>
              <button type="button" aria-label="Close comment" onClick={() => setCommentThread(null)}><X size={16} /></button>
            </div>
          </header>
          <div className="comment-thread-body">
            <div className="comment-item-head"><span className="comment-avatar">YG</span><strong>{activeCommentThread.author}</strong><time>{new Date(activeCommentThread.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time></div>
            <p>{activeCommentThread.text}</p>
            {activeCommentThread.replies.map((reply) => (
              <div className="comment-thread-reply" key={reply.id}><span className="comment-avatar">YG</span><div><strong>{reply.author}</strong><p>{reply.text}</p></div></div>
            ))}
            <form className="comment-reply comment-thread-reply-form" onSubmit={(event) => { event.preventDefault(); addCommentReply(activeCommentThread.id); }}>
              <input value={replyDraft} onChange={(event) => setReplyDraft(event.target.value)} placeholder="Reply here" aria-label="Reply" />
              <button type="submit" disabled={!replyDraft.trim()} aria-label="Send reply"><Send size={14} /></button>
            </form>
          </div>
        </section>
      ) : commentComposer && commentComposerPopupPosition ? (
        <form
          ref={commentComposerPopupRef}
          className="comment-composer"
          style={commentComposerPopupPosition}
          onSubmit={(event) => { event.preventDefault(); addComment(); }}
        >
          <div className="comment-composer-avatar">YG</div>
          <textarea
            autoFocus
            rows={3}
            value={commentDraft}
            onChange={(event) => setCommentDraft(event.target.value)}
            placeholder="Add a comment. Use @ to mention"
            aria-label="Comment text"
          />
          <div className="comment-composer-actions">
            <span>@</span><span>☺</span>
            <button type="submit" disabled={!commentDraft.trim()} aria-label="Send comment"><Send size={16} /></button>
          </div>
        </form>
      ) : null}

      {commentsOpen ? (
        <aside className="comments-panel" aria-label="Comments">
          <div className="comments-panel-head">
            <strong>Comments</strong>
            <button type="button" onClick={() => setCommentsOpen(false)} aria-label="Close comments"><X size={17} /></button>
          </div>
          <div className="comments-list">
            {!comments.length ? (
              <div className="comments-empty"><MessageCircle size={24} /><strong>No comments yet</strong><span>Choose the comment tool, then click anywhere on the canvas.</span></div>
            ) : comments.map((comment) => (
              <article
                key={comment.id}
                className={`comment-item ${selectedCommentId === comment.id ? "is-selected" : ""}`}
                onClick={() => {
                  setSelectedCommentId(comment.id);
                  setCommentThread({ id: comment.id, position: { x: comment.position.x + 34, y: comment.position.y + 34 } });
                }}
              >
                <div className="comment-item-head"><span className="comment-avatar">YG</span><strong>{comment.author}</strong><time>{new Date(comment.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time></div>
                <p>{comment.text}</p>
                <span className="comment-replies">{comment.replies.length} {comment.replies.length === 1 ? "reply" : "replies"}</span>
              </article>
            ))}
          </div>
        </aside>
      ) : null}

      <aside className={`inspector ${inspectorOpen && (selectedNode || selectedEdge) && selectedNode?.data.shape !== "text" ? "is-open" : ""}`}>
        <div className="inspector-head">
          <div>
            <span>
              {selectedEdge
                ? "CONNECTION INSPECTOR"
                : selectedLegend
                  ? "LEGEND AREA INSPECTOR"
                  : selectedLegendKey
                    ? "LEGEND KEY INSPECTOR"
                  : "NODE INSPECTOR"}
            </span>
            <strong>
              {selectedEdge
                ? "Edit connection"
                : selectedLegend
                  ? "Edit mapped area"
                  : selectedLegendKey
                    ? "Edit stacked identifiers"
                  : "Edit component"}
            </strong>
          </div>
          <button aria-label="Close inspector" onClick={() => setInspectorOpen(false)}>
            <X size={18} />
          </button>
        </div>
        {selectedLegendKey ? (
          <div className="inspector-body component-inspector-body">
            <div className="editor-section-heading section-content-heading"><span>01</span><div><strong>Content</strong><small>Name and supporting text</small></div></div>
            <label className="component-title-control">
              <span>Legend title</span>
              <input
                value={selectedLegendKey.data.label}
                onChange={(event) => updateSelected({ label: event.target.value })}
              />
            </label>

            <div className="editor-section-heading section-style-heading" style={{ marginTop: 14 }}>
              <span>02</span>
              <div>
                <strong>Orientation & Angle</strong>
                <small>Flip 90° or adjust layout</small>
              </div>
            </div>

            <fieldset className="legend-angle-controls inspector-control-card">
              <legend>Angle & Rotation</legend>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <button
                  type="button"
                  className="reset-connection-route"
                  style={{ flex: 1, minHeight: 34, padding: "0 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 12 }}
                  onClick={flipLegendNode}
                  title="Rotate angle by 90 degrees (cycles 0° → 90° → 180° → 270°)"
                >
                  <RotateCw size={14} />
                  Flip 90° ({selectedLegendKey.data.rotation ?? 0}°)
                </button>
                <button
                  type="button"
                  className="reset-connection-route"
                  style={{ flex: 1, minHeight: 34, padding: "0 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 12 }}
                  onClick={swapLegendDimensions}
                  title="Swap Width and Height dimensions"
                >
                  <FlipHorizontal size={14} />
                  Swap W ↔ H
                </button>
              </div>

              <div className="line-orientation-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                {[0, 90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    className={(selectedLegendKey.data.rotation ?? 0) === deg ? "active" : ""}
                    onClick={() => setLegendRotation(deg)}
                    style={{ padding: "6px 0", fontSize: 12, fontWeight: 600, textAlign: "center" }}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="legend-layout-controls inspector-control-card" style={{ marginTop: 10 }}>
              <legend>Card Layout Style</legend>
              <div className="line-orientation-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                <button
                  type="button"
                  className={(selectedLegendKey.data.legendOrientation ?? "auto") === "vertical" ? "active" : ""}
                  onClick={() => setLegendLayout("vertical")}
                  title="Vertical column layout"
                >
                  Vertical
                </button>
                <button
                  type="button"
                  className={(selectedLegendKey.data.legendOrientation ?? "auto") === "horizontal" ? "active" : ""}
                  onClick={() => setLegendLayout("horizontal")}
                  title="Horizontal row / banner layout"
                >
                  Horizontal
                </button>
                <button
                  type="button"
                  className={(selectedLegendKey.data.legendOrientation ?? "auto") === "auto" ? "active" : ""}
                  onClick={() => setLegendLayout("auto")}
                  title="Auto-adapt based on box dimensions"
                >
                  Auto
                </button>
              </div>
            </fieldset>

            <div className="editor-section-heading section-content-heading" style={{ marginTop: 14 }}>
              <span>03</span>
              <div>
                <strong>Legend Items</strong>
                <small>Linked components</small>
              </div>
            </div>
            <div className="legend-key-inspector-list">
              {(selectedLegendKey.data.legendEntries ?? []).map((entry) => (
                <div key={entry.id}>
                  <i style={{ backgroundColor: entry.color }} />
                  <span>
                    <strong>{entry.label}</strong>
                    <small>{entry.count} component{entry.count === 1 ? "" : "s"}</small>
                  </span>
                </div>
              ))}
            </div>
            <div className="inspector-tip" style={{ marginTop: 10 }}>
              <CircleHelp size={16} />
              This card updates automatically. Drag it anywhere on the canvas and edit each area to
              change its label or color.
            </div>
          </div>
        ) : selectedLegend ? (
          <div className="inspector-body">
            <label className="component-description-control">
              <span>Legend label</span>
              <input
                value={selectedLegend.data.label}
                onChange={(event) => updateSelected({ label: event.target.value })}
              />
            </label>
            <label className="description-toggle inspector-apply-toggle">
              <span>
                <strong>Show area label badge</strong>
                <small>Display the title badge inside the shaded container.</small>
              </span>
              <input
                type="checkbox"
                checked={Boolean(selectedLegend.data.showAreaLabel)}
                onChange={(event) => updateSelected({ showAreaLabel: event.target.checked })}
              />
              <i aria-hidden="true" />
            </label>
            <label className="legend-color-control">
              <span>Area color</span>
              <div>
                <input
                  type="color"
                  value={selectedLegend.data.legendColor ?? "#0ea5c6"}
                  onChange={(event) => updateSelected({ legendColor: event.target.value })}
                />
                <output>{selectedLegend.data.legendColor ?? "#0ea5c6"}</output>
              </div>
            </label>
            <label className="line-label-size">
              <span>Transparency</span>
              <div>
                <input
                  type="range"
                  min="0.04"
                  max="0.32"
                  step="0.02"
                  value={selectedLegend.data.legendOpacity ?? 0.12}
                  onChange={(event) =>
                    updateSelected({ legendOpacity: Number(event.target.value) })
                  }
                />
                <output>{Math.round((selectedLegend.data.legendOpacity ?? 0.12) * 100)}%</output>
              </div>
              <small>Lower values keep the architecture easier to read.</small>
            </label>
            <fieldset className="legend-angle-controls inspector-control-card" style={{ marginTop: 10 }}>
              <legend>Angle & Rotation</legend>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <button
                  type="button"
                  className="reset-connection-route"
                  style={{ flex: 1, minHeight: 34, padding: "0 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 12 }}
                  onClick={flipLegendNode}
                  title="Rotate angle by 90 degrees (cycles 0° → 90° → 180° → 270°)"
                >
                  <RotateCw size={14} />
                  Flip 90° ({selectedLegend.data.rotation ?? 0}°)
                </button>
                <button
                  type="button"
                  className="reset-connection-route"
                  style={{ flex: 1, minHeight: 34, padding: "0 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 12 }}
                  onClick={swapLegendDimensions}
                  title="Swap Width and Height dimensions"
                >
                  <FlipHorizontal size={14} />
                  Swap W ↔ H
                </button>
              </div>
              <div className="line-orientation-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                {[0, 90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    className={(selectedLegend.data.rotation ?? 0) === deg ? "active" : ""}
                    onClick={() => setLegendRotation(deg)}
                    style={{ padding: "6px 0", fontSize: 12, fontWeight: 600, textAlign: "center" }}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset style={{ marginTop: 12 }}>
              <legend>Components in this area</legend>
              <div className="legend-member-list">
                {componentNodes.map((node) => {
                  const memberIds = selectedLegend.data.legendNodeIds ?? [];
                  const checked = memberIds.includes(node.id);
                  return (
                    <label key={node.id} className="legend-member-option">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const nextIds = checked
                            ? memberIds.filter((id) => id !== node.id)
                            : [...memberIds, node.id];
                          updateLegendMembers(selectedLegend.id, nextIds);
                        }}
                      />
                      <span>{node.data.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <button
              type="button"
              className="fit-legend-button"
              disabled={!selectedLegend.data.legendNodeIds?.length}
              onClick={() => fitLegendToMembers(selectedLegend.id)}
            >
              <Maximize2 size={15} />
              Fit area to selected components
            </button>
            <button
              type="button"
              className="delete-connection"
              onClick={() => removeLegendArea(selectedLegend.id)}
            >
              <Trash2 size={16} />
              Remove legend area
            </button>
            <div className="inspector-tip">
              <CircleHelp size={16} />
              Drag the colored area anywhere on the canvas. Use Fit area after moving its components.
            </div>
          </div>
        ) : selectedNode ? (
          <div className={`inspector-body ${selectedTextTarget ? "text-editing-only" : ""}`}>
            {selectedTextTarget ? <>
              <div className="editor-section-heading section-type-heading"><span>01</span><div><strong>Text</strong><small>Editing this {selectedTextTarget}</small></div></div>
              <div className="text-target-tabs" role="tablist" aria-label="Text to edit">
                <button type="button" role="tab" aria-selected={selectedTextTarget === "title"} className={selectedTextTarget === "title" ? "active" : ""} onClick={() => updateSelected({ editingTextTarget: "title" })}>Title</button>
                {selectedNode.data.shape !== "database" ? <button type="button" role="tab" aria-selected={selectedTextTarget === "description"} className={selectedTextTarget === "description" ? "active" : ""} onClick={() => updateSelected({ editingTextTarget: "description" })}>Description</button> : null}
                {selectedNode.data.shape === "header-card" ? <button type="button" role="tab" aria-selected={selectedTextTarget === "header"} className={selectedTextTarget === "header" ? "active" : ""} onClick={() => updateSelected({ editingTextTarget: "header" })}>Header</button> : null}
              </div>
              <fieldset className="component-text-controls inspector-control-card">
                <legend>{selectedTextTarget === "title" ? "Title" : "Description"} text</legend>
                <div className="text-visibility-controls" aria-label="Visible text areas">
                  <label className="description-toggle inspector-apply-toggle"><span><strong>Show title</strong><small>Reserve space for the node title.</small></span><input type="checkbox" checked={selectedNode.data.showTitle !== false} onChange={(event) => updateSelected({ showTitle: event.target.checked })} /><i aria-hidden="true" /></label>
                  <label className="description-toggle inspector-apply-toggle"><span><strong>Show description</strong><small>Reserve space for supporting text.</small></span><input type="checkbox" checked={selectedNode.data.showDescription !== false} onChange={(event) => updateSelected({ showDescription: event.target.checked })} /><i aria-hidden="true" /></label>
                </div>
                {selectedTextTarget === "title" ? <label><span>Text</span><input autoFocus value={selectedNode.data.label} onChange={(event) => updateSelected({ label: event.target.value })} /></label> : selectedTextTarget === "header" ? <label><span>Text</span><input autoFocus value={selectedNode.data.headerText ?? "Header"} onChange={(event) => updateSelected({ headerText: event.target.value })} /></label> : <label><span>Text</span><textarea rows={3} value={selectedNode.data.description ?? ""} onChange={(event) => updateSelected({ description: event.target.value })} /></label>}
                <label><span>Font</span><select value={selectedTextStyle.fontFamily ?? ""} onChange={(event) => updateSelectedTextStyle({ fontFamily: event.target.value || undefined })}><option value="">System</option><option value="Inter, Arial, sans-serif">Inter</option><option value="Arial, sans-serif">Arial</option><option value="Georgia, serif">Georgia</option><option value="'Times New Roman', Times, serif">Times New Roman</option><option value="'Courier New', monospace">Courier New</option></select></label>
                {selectedTextTarget === "header" ? <div className="header-editor-colors">
                  <label><span>Header background</span><input type="color" value={selectedNode.data.headerColor ?? "#f59e0b"} onChange={(event) => updateSelected({ headerColor: event.target.value })} /></label>
                  <label><span>Header text</span><input type="color" value={selectedTextStyle.color ?? "#ffffff"} onChange={(event) => updateSelectedTextStyle({ color: event.target.value })} /></label>
                </div> : null}
                <label>
                  <span>Font size (px)</span>
                  <input
                    type="number"
                    min="6"
                    max="128"
                    placeholder={String(selectedTextTarget === "title" ? 13 : selectedTextTarget === "header" ? 11 : 10)}
                    value={
                      (() => {
                        const val = selectedTextTarget === "title"
                          ? selectedNode.data.titleSize
                          : selectedTextTarget === "header"
                            ? selectedNode.data.headerSize
                            : selectedNode.data.descriptionSize;
                        return val === undefined || val === null || val === 0 ? "" : val;
                      })()
                    }
                    onFocus={(event) => event.target.select()}
                    onChange={(event) => {
                      const raw = event.target.value;
                      const targetKey = selectedTextTarget === "title" ? "titleSize" : selectedTextTarget === "header" ? "headerSize" : "descriptionSize";
                      if (raw === "") {
                        updateTextSize(targetKey, 0, false);
                        return;
                      }
                      const parsed = parseInt(raw, 10);
                      if (!Number.isNaN(parsed)) {
                        updateTextSize(targetKey, Math.min(128, Math.max(0, parsed)), false);
                      }
                    }}
                    onBlur={(event) => {
                      const targetKey = selectedTextTarget === "title" ? "titleSize" : selectedTextTarget === "header" ? "headerSize" : "descriptionSize";
                      const fallback = selectedTextTarget === "title" ? 13 : selectedTextTarget === "header" ? 11 : 10;
                      const parsed = parseInt(event.target.value, 10);
                      const clamped = Number.isNaN(parsed) || parsed < 6 ? fallback : Math.min(128, parsed);
                      updateTextSize(targetKey, clamped, false);
                    }}
                  />
                </label>
                <label className="description-toggle inspector-apply-toggle"><span><strong>Grow box with text</strong><small>Increase the node size as its text gets larger.</small></span><input type="checkbox" checked={Boolean(selectedNode.data.autoGrowWithText)} onChange={(event) => updateAutoGrowWithText(event.target.checked)} /><i aria-hidden="true" /></label>
                <div className="text-style-actions" role="group" aria-label="Text style">
                  <button type="button" title="Bold" className={selectedTextStyle.fontWeight === 700 ? "active" : ""} onClick={() => updateSelectedTextStyle({ fontWeight: selectedTextStyle.fontWeight === 700 ? 400 : 700 })}><strong>B</strong></button>
                  <button type="button" title="Italic" className={selectedTextStyle.fontStyle === "italic" ? "active" : ""} onClick={() => updateSelectedTextStyle({ fontStyle: selectedTextStyle.fontStyle === "italic" ? "normal" : "italic" })}><em>I</em></button>
                  <button type="button" title="Underline" className={selectedTextStyle.textDecoration === "underline" ? "active" : ""} onClick={() => updateSelectedTextStyle({ textDecoration: selectedTextStyle.textDecoration === "underline" ? "none" : "underline" })}><u>U</u></button>
                  {(["left", "center", "right", "justify"] as const).map((alignment) => {
                    const AlignmentIcon = alignment === "left" ? AlignLeft : alignment === "center" ? AlignCenter : alignment === "right" ? AlignRight : AlignJustify;
                    return <button type="button" key={alignment} title={`Align ${alignment}`} aria-label={`Align ${alignment}`} className={(selectedTextStyle.textAlign ?? "left") === alignment ? "active" : ""} onClick={() => updateSelectedTextStyle({ textAlign: alignment })}><AlignmentIcon size={17} /></button>;
                  })}
                  {selectedTextTarget !== "header" ? <label className="text-color-picker" title="Text color" style={{ "--text-color": selectedTextStyle.color ?? (selectedTextTarget === "title" ? "#152337" : "#667589") } as CSSProperties}><span>A</span><input type="color" value={selectedTextStyle.color ?? (selectedTextTarget === "title" ? "#152337" : "#667589")} onChange={(event) => updateSelectedTextStyle({ color: event.target.value })} /></label> : null}
                </div>
              </fieldset>
              <button type="button" className="close-text-editor" onClick={() => updateSelected({ editingTextTarget: undefined })}>Done editing text</button>
            </> : <div className="inspector-tip"><Type size={16} /> Double-click a component to edit its title, or double-click its description to customize that text.</div>}
            <div className="editor-section-heading section-structure-heading"><span>04</span><div><strong>Structure</strong><small>{selectedComponentCategory === "erd" ? "Table columns and details" : selectedComponentCategory === "fishbone" ? "Fishbone branch and category options" : selectedComponentCategory === "service" ? "Service selection" : selectedComponentCategory === "flowchart" ? "Flowchart symbol and icon" : "Shape selection"}</small></div></div>
            {selectedComponentCategory === "erd" ? (
              <fieldset className="component-erd-controls inspector-control-card">
                <legend>ERD table</legend>
                <div className="erd-columns-control">
                  <span>Columns</span>
                  <div className="erd-column-editor-list">
                    {normalizeErdColumns(selectedNode.data.erdColumns).map((column, index, columns) => (
                      <label key={column.id}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <input
                          value={column.name}
                          placeholder="column_name or id (PK)"
                          onChange={(event) => updateSelected({
                            erdColumns: columns.map((item) => item.id === column.id ? { ...item, name: event.target.value } : item),
                          })}
                        />
                      </label>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="add-erd-column"
                    disabled={normalizeErdColumns(selectedNode.data.erdColumns).some((column) => !column.name.trim())}
                    onClick={() => updateSelected({
                      erdColumns: [
                        ...normalizeErdColumns(selectedNode.data.erdColumns),
                        { id: `erd-column-${Date.now()}`, name: "" },
                      ],
                    })}
                  >
                    <Plus size={14} /> Add column
                  </button>
                  <small>Add and name one column at a time. Connector points appear after a column has a name.</small>
                </div>
                <label className="description-toggle inspector-apply-toggle">
                  <span>
                    <strong>Show column details</strong>
                    <small>Expand this table on the canvas.</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedNode.data.erdExpanded && normalizeErdColumns(selectedNode.data.erdColumns).some((column) => column.name.trim()))}
                    disabled={!normalizeErdColumns(selectedNode.data.erdColumns).some((column) => column.name.trim())}
                    onChange={(event) => updateSelected({ erdExpanded: event.target.checked })}
                  />
                  <i aria-hidden="true" />
                </label>
              </fieldset>
            ) : selectedComponentCategory === "fishbone" ? (
              <fieldset className="component-fishbone-controls inspector-control-card">
                <legend>{selectedNode.data.shape === "fishbone-branch" ? "Cause branch" : selectedNode.data.shape === "fishbone-circle" ? "Category circle" : "Main spine"}</legend>
                {selectedNode.data.shape === "fishbone-branch" ? <>
                  <label><span>Number of cause lines</span><select value={selectedNode.data.fishboneLineCount ?? 3} onChange={(event) => updateSelectedFishbone({ fishboneLineCount: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count}</option>)}</select></label>
                  <label className="inspector-select-label"><span>Branch position</span><select value={selectedNode.data.fishboneSide ?? "top"} onChange={(event) => updateSelectedFishbone({ fishboneSide: event.target.value as "top" | "bottom" })}><option value="top">Above main spine</option><option value="bottom">Below main spine</option></select></label>
                  <label className="inspector-select-label"><span>Line endpoint</span><select value={selectedNode.data.fishboneEndMarker ?? "arrow"} onChange={(event) => updateSelectedFishbone({ fishboneEndMarker: event.target.value as "arrow" | "circle" })}><option value="arrow">Arrow</option><option value="circle">Circle</option></select></label>
                  <label><span>Cause text size (px)</span><input type="number" min="8" max="128" placeholder="11" value={selectedNode.data.fishboneTextSize || ""} onFocus={(event) => event.target.select()} onChange={(event) => { const raw = event.target.value; if (raw === "") { updateSelectedFishbone({ fishboneTextSize: 0 }); return; } const parsed = parseInt(raw, 10); if (!Number.isNaN(parsed)) updateSelectedFishbone({ fishboneTextSize: Math.min(128, Math.max(0, parsed)) }); }} onBlur={(event) => { const parsed = parseInt(event.target.value, 10); updateSelectedFishbone({ fishboneTextSize: Number.isNaN(parsed) || parsed < 8 ? 11 : Math.min(128, parsed) }); }} /></label>
                  <label className="description-toggle inspector-apply-toggle"><span><strong>Link all line lengths</strong><small>Adjusting one length updates every cause line.</small></span><input type="checkbox" checked={linkFishboneLineLengths} onChange={(event) => setLinkFishboneLineLengths(event.target.checked)} /><i aria-hidden="true" /></label>
                  <div className="fishbone-label-fields">
                    {Array.from({ length: selectedNode.data.fishboneLineCount ?? 3 }, (_, index) => <div className="fishbone-line-editor" key={index}>
                      <label><span>Line {index + 1}</span><input value={selectedNode.data.fishboneLabels?.[index] ?? ""} placeholder={`Cause ${index + 1}`} onChange={(event) => updateSelectedFishbone({ fishboneLabels: Array.from({ length: selectedNode.data.fishboneLineCount ?? 3 }, (__, labelIndex) => labelIndex === index ? event.target.value : (selectedNode.data.fishboneLabels?.[labelIndex] ?? `Cause ${labelIndex + 1}`)) })} /></label>
                      <label className="fishbone-line-length"><span>Length</span><input type="range" min="0" max="100" value={selectedNode.data.fishboneLineLengths?.[index] ?? 100} onChange={(event) => { const length = Number(event.target.value); updateSelectedFishbone({ fishboneLineLengths: Array.from({ length: selectedNode.data.fishboneLineCount ?? 3 }, (__, lineIndex) => linkFishboneLineLengths || lineIndex === index ? length : (selectedNode.data.fishboneLineLengths?.[lineIndex] ?? 100)) }); }} /><output>{selectedNode.data.fishboneLineLengths?.[index] ?? 100}%</output></label>
                    </div>)}
                  </div>
                  <small>The branch only grows vertically when lines are added. Text never changes its width; adjust each line manually when needed.</small>
                </> : selectedNode.data.shape === "fishbone-circle" ? <>
                  <label><span>Circle text</span><input value={selectedNode.data.label} onChange={(event) => updateSelectedFishbone({ label: event.target.value })} /></label>
                  <label><span>Category text size (px)</span><input type="number" min="8" max="128" placeholder="10" value={selectedNode.data.fishboneCircleTextSize || ""} onFocus={(event) => event.target.select()} onChange={(event) => { const raw = event.target.value; if (raw === "") { updateSelectedFishbone({ fishboneCircleTextSize: 0 }); return; } const parsed = parseInt(raw, 10); if (!Number.isNaN(parsed)) updateSelectedFishbone({ fishboneCircleTextSize: Math.min(128, Math.max(0, parsed)) }); }} onBlur={(event) => { const parsed = parseInt(event.target.value, 10); updateSelectedFishbone({ fishboneCircleTextSize: Number.isNaN(parsed) || parsed < 8 ? 10 : Math.min(128, parsed) }); }} /></label>
                  <label className="description-toggle inspector-apply-toggle"><span><strong>Bold category text</strong><small>Applies inside or beside the circle.</small></span><input type="checkbox" checked={selectedNode.data.fishboneCircleTextBold !== false} onChange={(event) => updateSelectedFishbone({ fishboneCircleTextBold: event.target.checked })} /><i aria-hidden="true" /></label>
                  <label className="description-toggle inspector-apply-toggle"><span><strong>Use a Fishbone icon</strong><small>Show the title beside the circle.</small></span><input type="checkbox" checked={Boolean(selectedNode.data.fishboneCircleIconMode)} onChange={(event) => updateSelectedFishbone({ fishboneCircleIconMode: event.target.checked, icon: event.target.checked && !fishboneIconOptions.some((option) => option.value === selectedNode.data.icon) ? fishboneIconOptions[0].value : selectedNode.data.icon })} /><i aria-hidden="true" /></label>
                  {selectedNode.data.fishboneCircleIconMode ? <div className="fishbone-icon-picker option-grid icon-grid" aria-label="Fishbone category icons">
                    {fishboneIconOptions.map((option) => {
                      const FishboneIcon = iconMap[option.value];
                      return <button key={option.value} type="button" title={option.label} aria-label={option.label} className={selectedNode.data.icon === option.value ? "active" : ""} onClick={() => updateSelectedFishbone({ icon: option.value })}><FishboneIcon size={18} /></button>;
                    })}
                  </div> : null}
                </> : <small>Drag either end to resize the main fishbone spine. Category branches and circles remain independent editable components.</small>}
              </fieldset>
            ) : selectedComponentCategory === "service" ? (
              <fieldset className="component-service-controls inspector-control-card">
                <legend>Service</legend>
                <div className="service-preset-grid">
                  {servicePresets.map((service) => {
                    const isActive = service.logo
                      ? selectedNode.data.serviceLogo === service.logo
                      : selectedNode.data.serviceSymbol === service.kind;
                    return (
                      <button
                        type="button"
                        key={service.label}
                        title={service.label}
                        aria-label={`Use ${service.label} service preset`}
                        aria-pressed={isActive}
                        className={isActive ? "active" : ""}
                        onClick={() => updateSelected({
                          label: service.label,
                          shape: "service",
                          icon: service.icon,
                          tone: service.tone,
                          serviceLogo: service.logo,
                          serviceSymbol: service.kind,
                          componentCategory: "service",
                          hideIcon: false,
                          legendColor: undefined,
                        })}
                      >
                        {service.logo ? (
                          <img className="service-preset-logo" src={service.logo} alt="" />
                        ) : service.kind === "mobile" ? (
                          <Smartphone className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "user" ? (
                          <UserRound className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "computer" ? (
                          <Monitor className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "server" ? (
                          <Server className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "security" ? (
                          <LockKeyhole className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "cloud" ? (
                          <Cloud className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "domain" ? (
                          <Globe2 className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "auth" ? (
                          <UserRoundCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "protection" ? (
                          <ShieldCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "ai" ? (
                          <BrainCircuit className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "cashflow" ? (
                          <Banknote className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "business-permit" ? (
                          <FileText className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "business-owner" ? (
                          <BriefcaseBusiness className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "scoring" ? (
                          <ChartNoAxesCombined className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "levels" ? (
                          <Layers3 className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "analytics" ? (
                          <ChartPie className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "confidence-up" ? (
                          <TrendingUp className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "current-access" ? (
                          <KeyRound className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "fraud" ? (
                          <ShieldAlert className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "received-guidance" ? (
                          <MessageCircleCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "process" ? (
                          <Workflow className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "financial-organization" ? (
                          <Landmark className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "business-literacy" ? (
                          <BookOpenCheck className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "business-leverage" ? (
                          <TrendingUp className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : service.kind === "resolve-concern" ? (
                          <CircleHelp className="service-preset-symbol" size={20} aria-hidden="true" />
                        ) : (
                          <Database className="service-preset-symbol" size={20} aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : (
              <>
                <fieldset className="component-shape-controls inspector-control-card">
                  <legend>Shape</legend>
                  <div className="option-grid shape-grid">
                    {shapeOptions.filter((option) => shapesByCategory[selectedComponentCategory === "flowchart" ? "flowchart" : "shape"].includes(option.value)).map((option) => (
                      <button
                        key={option.value}
                        title={option.label}
                        aria-label={option.label}
                        className={selectedNode.data.shape === option.value ? "active" : ""}
                        onClick={() => updateSelected({
                          shape: option.value,
                          icon: defaultIconForShape(option.value),
                          serviceLogo: undefined,
                          serviceSymbol: undefined,
                          componentCategory: selectedComponentCategory === "flowchart" ? "flowchart" : "shape",
                          hideIcon: selectedComponentCategory !== "flowchart",
                        })}
                      >
                        <ShapeOutlinePreview shape={option.value} className="shape-outline-preview" />
                      </button>
                    ))}
                  </div>
                </fieldset>
                {selectedComponentCategory === "flowchart" ? <fieldset className="component-icon-controls inspector-control-card">
                  <legend>Icon</legend>
                  <div className="option-grid icon-grid">
                    <button
                      title="No icon"
                      aria-label="No icon"
                      className={selectedNode.data.hideIcon ? "active icon-none-option" : "icon-none-option"}
                      onClick={() => updateSelected({ hideIcon: true })}
                    >
                      <X size={18} />
                    </button>
                    {iconOptions.map((option) => {
                      const Icon = iconMap[option.value];
                      return (
                        <button
                          key={option.value}
                          title={option.label}
                          aria-label={option.label}
                          className={!selectedNode.data.hideIcon && selectedNode.data.icon === option.value ? "active" : ""}
                          onClick={() => updateSelected({ icon: option.value, hideIcon: false })}
                        >
                          <Icon size={18} />
                        </button>
                      );
                    })}
                  </div>
                </fieldset> : null}
              </>
            )}
            {selectedNode.data.shape === "side-panel" || selectedNode.data.shape === "left-panel" ? <fieldset className="component-segment-controls inspector-control-card">
              <legend>Side areas</legend>
              <div className="appearance-color-row">
                <label><span>{selectedNode.data.shape === "left-panel" ? "Side" : "Left"}</span><input type="color" value={selectedNode.data.leftPanelColor ?? "#dbeafe"} onChange={(event) => updateSelected({ leftPanelColor: event.target.value })} /></label>
                {selectedNode.data.shape === "side-panel" ? <label><span>Right</span><input type="color" value={selectedNode.data.rightPanelColor ?? "#dbeafe"} onChange={(event) => updateSelected({ rightPanelColor: event.target.value })} /></label> : null}
              </div>
              {selectedNode.data.shape === "left-panel" ? <label className="inspector-select-label"><span>Side location</span><select value={selectedNode.data.panelSide ?? "left"} onChange={(event) => updateSelected({ panelSide: event.target.value as "left" | "right" })}><option value="left">Left</option><option value="right">Right</option></select></label> : null}
              <small>The side area is color-only. Title and description stay in the larger panel.</small>
            </fieldset> : null}
            <div className="editor-section-heading section-appearance-heading"><span>03</span><div><strong>Appearance</strong><small>Accent, fill, and outline</small></div></div>
            <fieldset className="component-accent-controls inspector-control-card">
              <legend>Accent and icon color</legend>
              <div className="tone-row">
                {(["cyan", "violet", "amber", "emerald", "slate", "rose", "black"] as NodeTone[]).map(
                  (tone) => (
                    <button
                      key={tone}
                      className={`tone-button ${tone} ${
                        !selectedNode.data.legendColor && selectedNode.data.tone === tone ? "active" : ""
                      }`}
                      aria-label={`${tone} color`}
                      onClick={() => updateSelected({ tone, legendColor: undefined })}
                    />
                  ),
                )}
                <label className={`tone-custom-button ${selectedNode.data.legendColor ? "active" : ""}`} title="Custom color">
                  <input
                    type="color"
                    value={selectedNode.data.legendColor ?? "#0ea5c6"}
                    onChange={(event) => updateSelected({ legendColor: event.target.value })}
                  />
                  <Plus size={14} />
                </label>
              </div>
            </fieldset>
            <fieldset className="component-appearance-controls inspector-control-card">
              <legend>Surface</legend>
              <div className="appearance-color-row">
                <label>
                  <span>Fill</span>
                  <input
                    type="color"
                    value={selectedNode.data.fillColor ?? "#ffffff"}
                    onChange={(event) => updateSelected({ fillColor: event.target.value })}
                  />
                </label>
                <label>
                  <span>Outline</span>
                  <input
                    type="color"
                    value={selectedNode.data.outlineColor ?? selectedNode.data.legendColor ?? "#0ea5c6"}
                    onChange={(event) => updateSelected({ outlineColor: event.target.value })}
                  />
                </label>
              </div>
              <label className="fill-opacity-control">
                <span>Fill opacity</span>
                <div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={selectedNode.data.fillOpacity ?? 100}
                    onChange={(event) => updateSelected({ fillOpacity: Number(event.target.value) })}
                  />
                  <output>{selectedNode.data.fillOpacity ?? 100}%</output>
                </div>
              </label>
              <div className="outline-style-options" role="group" aria-label="Outline style">
                {(["solid", "dashed", "small-dashed"] as const).map((style) => (
                  <button
                    key={style}
                    className={(selectedNode.data.outlineStyle ?? "solid") === style ? "active" : ""}
                    onClick={() => updateSelected({ outlineStyle: style })}
                  >
                    <i className={`outline-sample ${style}`} aria-hidden="true" />
                    <span>{style === "small-dashed" ? "Small dash" : style[0].toUpperCase() + style.slice(1)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            {selectedNode.data.shape !== "group" &&
              selectedNode.data.shape !== "legend" &&
              selectedNode.data.shape !== "legend-key" &&
              selectedNode.data.shape !== "comment" &&
              selectedNode.data.shape !== "database" &&
              selectedNode.data.shape !== "decision" &&
              selectedNode.data.shape !== "fishbone-spine" &&
              selectedNode.data.shape !== "fishbone-branch" &&
              selectedNode.data.shape !== "fishbone-circle" && (() => {
                const isService = Boolean(selectedNode.data.serviceLogo || selectedNode.data.serviceSymbol);
                const defaultCount =
                  selectedNode.data.shape === "header-card" || (selectedNode.data.shape === "service" && componentCategoryFor(selectedNode.data) === "flowchart")
                    ? 8
                    : isService ? 3 : 5;
                const isLemma = selectedNode.id === "service-1786427960546" || selectedNode.data.label === "LemmaAI Tutoring System";
                const currentTop = selectedNode.data.topConnectorCount ?? (isLemma ? 12 : (selectedNode.data.connectorCount ?? defaultCount));
                const currentBottom = selectedNode.data.bottomConnectorCount ?? selectedNode.data.connectorCount ?? defaultCount;
                const currentLeft = selectedNode.data.leftConnectorCount ?? selectedNode.data.connectorCount ?? defaultCount;
                const currentRight = selectedNode.data.rightConnectorCount ?? selectedNode.data.connectorCount ?? defaultCount;

                return (
                  <fieldset className="component-connectors-controls inspector-control-card">
                    <legend>Connectors</legend>
                    <div className="connector-counts-grid">
                      <label>
                        <span>Top</span>
                        <select
                          value={currentTop}
                          onChange={(event) => {
                            const val = Number(event.target.value);
                            updateSelected({ topConnectorCount: val });
                            window.setTimeout(() => updateNodeInternals(selectedNode.id), 0);
                          }}
                        >
                          {CONNECTOR_COUNT_OPTIONS.map((count) => (
                            <option key={count} value={count}>{count}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span>Bottom</span>
                        <select
                          value={currentBottom}
                          onChange={(event) => {
                            const val = Number(event.target.value);
                            updateSelected({ bottomConnectorCount: val });
                            window.setTimeout(() => updateNodeInternals(selectedNode.id), 0);
                          }}
                        >
                          {CONNECTOR_COUNT_OPTIONS.map((count) => (
                            <option key={count} value={count}>{count}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span>Left</span>
                        <select
                          value={currentLeft}
                          onChange={(event) => {
                            const val = Number(event.target.value);
                            updateSelected({ leftConnectorCount: val });
                            window.setTimeout(() => updateNodeInternals(selectedNode.id), 0);
                          }}
                        >
                          {CONNECTOR_COUNT_OPTIONS.map((count) => (
                            <option key={count} value={count}>{count}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span>Right</span>
                        <select
                          value={currentRight}
                          onChange={(event) => {
                            const val = Number(event.target.value);
                            updateSelected({ rightConnectorCount: val });
                            window.setTimeout(() => updateNodeInternals(selectedNode.id), 0);
                          }}
                        >
                          {CONNECTOR_COUNT_OPTIONS.map((count) => (
                            <option key={count} value={count}>{count}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="connector-counts-actions">
                      <label className="inspector-select-label">
                        <span>Set all sides</span>
                        <select
                          value=""
                          onChange={(event) => {
                            if (!event.target.value) return;
                            const val = Number(event.target.value);
                            updateSelected({
                              connectorCount: val,
                              topConnectorCount: val,
                              bottomConnectorCount: val,
                              leftConnectorCount: val,
                              rightConnectorCount: val,
                            });
                            window.setTimeout(() => updateNodeInternals(selectedNode.id), 0);
                          }}
                        >
                          <option value="">Apply to all sides…</option>
                          {CONNECTOR_COUNT_OPTIONS.map((count) => (
                            <option key={count} value={count}>{count} connectors each</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </fieldset>
                );
              })()}
            <div className="inspector-tip">
              <CircleHelp size={16} />
              Changes stay in your browser when you choose Save layout.
            </div>
          </div>
        ) : selectedEdge ? (
          <div className="inspector-body">
            <label>
              <span>Line label</span>
              <input
                placeholder="Example: Yes, No, File reference"
                value={typeof selectedEdge.label === "string" ? selectedEdge.label : ""}
                onChange={(event) => updateSelectedEdge({ label: event.target.value })}
              />
            </label>
            <label>
              <span>Label text size (px)</span>
              <input
                type="number"
                min="6"
                max="128"
                placeholder="12"
                value={
                  typeof selectedEdge.labelStyle?.fontSize === "number" && selectedEdge.labelStyle.fontSize > 0
                    ? selectedEdge.labelStyle.fontSize
                    : ""
                }
                onFocus={(event) => event.target.select()}
                onChange={(event) => {
                  const raw = event.target.value;
                  if (raw === "") {
                    updateSelectedEdge({
                      labelStyle: {
                        ...selectedEdge.labelStyle,
                        fontSize: 0,
                      },
                    });
                    return;
                  }
                  const parsed = parseInt(raw, 10);
                  if (!Number.isNaN(parsed)) {
                    updateSelectedEdge({
                      labelStyle: {
                        ...selectedEdge.labelStyle,
                        fontSize: Math.min(128, Math.max(0, parsed)),
                      },
                    });
                  }
                }}
                onBlur={(event) => {
                  const parsed = parseInt(event.target.value, 10);
                  const clamped = Number.isNaN(parsed) || parsed < 6 ? 12 : Math.min(128, parsed);
                  updateSelectedEdge({
                    labelStyle: {
                      ...selectedEdge.labelStyle,
                      fontSize: clamped,
                    },
                  });
                }}
              />
              <small>Applies to this connection label only.</small>
            </label>
            <label className="line-label-text-color">
              <span>Text color</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="color"
                  value={
                    typeof selectedEdge.labelStyle?.fill === "string" && selectedEdge.labelStyle.fill !== "#334155"
                      ? selectedEdge.labelStyle.fill
                      : "#000000"
                  }
                  onChange={(event) =>
                    updateSelectedEdge({
                      labelStyle: {
                        ...selectedEdge.labelStyle,
                        fill: event.target.value,
                      },
                    })
                  }
                />
                <output style={{ fontSize: 12, color: "#64748b" }}>
                  {typeof selectedEdge.labelStyle?.fill === "string" && selectedEdge.labelStyle.fill !== "#334155"
                    ? selectedEdge.labelStyle.fill
                    : "#000000"}
                </output>
              </div>
            </label>
            <fieldset className="line-label-orientation inspector-control-card">
              <legend>Label orientation</legend>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <button
                  type="button"
                  className="reset-connection-route"
                  style={{ flex: 1, minHeight: 32, padding: "0 10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 12 }}
                  onClick={() => {
                    const current = selectedEdgeOrientation;
                    if (current === "horizontal" || current === "auto") setEdgeOrientation("vertical-down");
                    else if (current === "vertical-down") setEdgeOrientation("vertical-up");
                    else setEdgeOrientation("horizontal");
                  }}
                  title="Flip angle 90°"
                >
                  <RotateCw size={14} />
                  Flip 90°
                </button>
              </div>
              <div className="line-orientation-grid">
                <button
                  type="button"
                  className={selectedEdgeOrientation === "auto" ? "active" : ""}
                  onClick={() => setEdgeOrientation("auto")}
                  title="Auto-align with line direction"
                >
                  <Route size={14} />
                  Auto
                </button>
                <button
                  type="button"
                  className={selectedEdgeOrientation === "horizontal" ? "active" : ""}
                  onClick={() => setEdgeOrientation("horizontal")}
                  title="Horizontal text (0°)"
                >
                  <Type size={14} />
                  Horizontal
                </button>
                <button
                  type="button"
                  className={selectedEdgeOrientation === "vertical-down" ? "active" : ""}
                  onClick={() => setEdgeOrientation("vertical-down")}
                  title="Vertical text: Top to bottom (90°)"
                >
                  <ArrowDown size={14} />
                  Vertical (↓)
                </button>
                <button
                  type="button"
                  className={selectedEdgeOrientation === "vertical-up" ? "active" : ""}
                  onClick={() => setEdgeOrientation("vertical-up")}
                  title="Vertical text: Bottom to top (-90°)"
                >
                  <ArrowUp size={14} />
                  Vertical (↑)
                </button>
              </div>
              <label className="description-toggle inspector-apply-toggle">
                <span><strong>Apply to all lines</strong><small>Use this orientation across all connection labels.</small></span>
                <input
                  type="checkbox"
                  checked={applyOrientationToAll}
                  onChange={(event) => setApplyOrientationToAll(event.target.checked)}
                />
                <i aria-hidden="true" />
              </label>
            </fieldset>
            <fieldset className="line-label-background inspector-control-card">
              <legend>Label background</legend>
              <label className="description-toggle inspector-apply-toggle">
                <span><strong>Show background</strong><small>Add a color behind this label.</small></span>
                <input
                  type="checkbox"
                  checked={
                    ((selectedEdge.data as { labelBackground?: boolean } | undefined)?.labelBackground ?? true) &&
                    selectedEdge.labelBgStyle?.fill !== "transparent" &&
                    selectedEdge.labelBgStyle?.fillOpacity !== 0
                  }
                  onChange={(event) => {
                    const isChecked = event.target.checked;
                    updateSelectedEdge({
                      data: { ...selectedEdge.data, labelBackground: isChecked },
                      labelBgStyle: {
                        ...selectedEdge.labelBgStyle,
                        fillOpacity: isChecked ? 1 : 0,
                        fill: isChecked
                          ? (typeof selectedEdge.labelBgStyle?.fill === "string" && selectedEdge.labelBgStyle.fill !== "transparent"
                              ? selectedEdge.labelBgStyle.fill
                              : "#ffffff")
                          : "transparent",
                      },
                    });
                  }}
                />
                <i aria-hidden="true" />
              </label>
              <label className="line-label-background-color">
                <span>Background color</span>
                <input
                  type="color"
                  disabled={
                    ((selectedEdge.data as { labelBackground?: boolean } | undefined)?.labelBackground ?? true) === false ||
                    selectedEdge.labelBgStyle?.fill === "transparent" ||
                    selectedEdge.labelBgStyle?.fillOpacity === 0
                  }
                  value={
                    typeof selectedEdge.labelBgStyle?.fill === "string" && selectedEdge.labelBgStyle.fill !== "transparent"
                      ? selectedEdge.labelBgStyle.fill
                      : "#ffffff"
                  }
                  onChange={(event) =>
                    updateSelectedEdge({
                      data: { ...selectedEdge.data, labelBackground: true },
                      labelBgStyle: { ...selectedEdge.labelBgStyle, fill: event.target.value, fillOpacity: 1 },
                    })
                  }
                />
              </label>
            </fieldset>
            {selectedEdgeIsErd ? (
              <fieldset className="erd-relationship-controls inspector-control-card">
                <legend>ERD relationship</legend>
                <div className="erd-cardinality-grid">
                  <label>
                    <span>{selectedEdgeSourceNode?.data.label ?? "Source"} end</span>
                    <select
                      value={((selectedEdge.data as { sourceCardinality?: ErdCardinality } | undefined)?.sourceCardinality) ?? "one"}
                      onChange={(event) => updateSelectedEdge({
                        data: { ...selectedEdge.data, sourceCardinality: event.target.value as ErdCardinality },
                      })}
                    >
                      <option value="default">Default</option>
                      <option value="one">One (1)</option>
                      <option value="zero-or-one">Zero or one (0..1)</option>
                      <option value="many">Many (*)</option>
                      <option value="one-or-many">One or many (1..*)</option>
                      <option value="zero-or-many">Zero or many (0..*)</option>
                    </select>
                  </label>
                  <label>
                    <span>{selectedEdgeTargetNode?.data.label ?? "Target"} end</span>
                    <select
                      value={((selectedEdge.data as { targetCardinality?: ErdCardinality } | undefined)?.targetCardinality) ?? "many"}
                      onChange={(event) => updateSelectedEdge({
                        data: { ...selectedEdge.data, targetCardinality: event.target.value as ErdCardinality },
                      })}
                    >
                      <option value="default">Default arrow</option>
                      <option value="one">One (1)</option>
                      <option value="zero-or-one">Zero or one (0..1)</option>
                      <option value="many">Many (*)</option>
                      <option value="one-or-many">One or many (1..*)</option>
                      <option value="zero-or-many">Zero or many (0..*)</option>
                    </select>
                  </label>
                </div>
                <small>Each selector controls the notation shown at that end of the relationship.</small>
              </fieldset>
            ) : null}
            <fieldset>
              <legend>Line style</legend>
              <div className="line-style-grid">
                <button
                  className={selectedEdgeLineStyle === "solid" ? "active" : ""}
                  onClick={() => setEdgeStyle("solid")}
                >
                  <i className="line-sample solid" />
                  Solid
                </button>
                <button
                  className={selectedEdgeLineStyle === "dashed" ? "active" : ""}
                  onClick={() => setEdgeStyle("dashed")}
                >
                  <i className="line-sample dashed" />
                  Dashed + moving
                </button>
                <button
                  className={selectedEdgeLineStyle === "flow-dot" ? "active" : ""}
                  onClick={() => setEdgeStyle("flow-dot")}
                >
                  <i className="line-sample flow-dot" />
                  Solid + moving dot
                </button>
              </div>
            </fieldset>
            <fieldset className="line-thickness-fieldset inspector-control-card">
              <legend>Line thickness</legend>
              <div className="line-thickness-presets">
                {[
                  { label: "1px", value: 1 },
                  { label: "1.7px", value: 1.7 },
                  { label: "2.5px", value: 2.5 },
                  { label: "4px", value: 4 },
                  { label: "6px", value: 6 },
                ].map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    className={Math.abs(selectedEdgeThickness - preset.value) < 0.15 ? "active" : ""}
                    onClick={() => setEdgeThickness(preset.value)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <label className="line-label-size" style={{ marginTop: 8 }}>
                <span>Thickness ({selectedEdgeThickness}px)</span>
                <div>
                  <input
                    type="range"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={selectedEdgeThickness}
                    onChange={(event) => setEdgeThickness(Number.parseFloat(event.target.value))}
                  />
                  <output>{selectedEdgeThickness}px</output>
                </div>
              </label>
              <label className="description-toggle inspector-apply-toggle" style={{ marginTop: 6 }}>
                <span><strong>Apply thickness to all lines</strong><small>Update every connection line on the canvas.</small></span>
                <input
                  type="checkbox"
                  checked={applyThicknessToAll}
                  onChange={(event) => {
                    const isChecked = event.target.checked;
                    setApplyThicknessToAll(isChecked);
                    if (isChecked) {
                      setEdges((current) =>
                        current.map((edgeItem) => ({
                          ...edgeItem,
                          style: {
                            ...edgeItem.style,
                            strokeWidth: selectedEdgeThickness,
                          },
                        })),
                      );
                    }
                  }}
                />
                <i aria-hidden="true" />
              </label>
            </fieldset>

            <fieldset className="line-color-fieldset inspector-control-card">
              <legend>Line color</legend>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="color"
                  value={selectedEdgeColor}
                  onChange={(event) => setEdgeColor(event.target.value)}
                  style={{ width: 44, height: 36, padding: 3, border: "1px solid #d6e0e8", borderRadius: 8, background: "#fff", cursor: "pointer" }}
                />
                <output style={{ fontSize: 12, color: "#475569", fontWeight: 700, fontFamily: "var(--font-geist-mono)" }}>
                  {selectedEdgeColor.toUpperCase()}
                </output>
                <div style={{ display: "flex", gap: 5, marginLeft: "auto" }}>
                  {[
                    "#000000",
                    "#64748b",
                    "#2563eb",
                    "#0891b2",
                    "#059669",
                    "#d97706",
                    "#e11d48",
                  ].map((presetColor) => (
                    <button
                      key={presetColor}
                      type="button"
                      onClick={() => setEdgeColor(presetColor)}
                      title={presetColor}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: presetColor,
                        border: selectedEdgeColor.toLowerCase() === presetColor.toLowerCase() ? "2px solid #000" : "1px solid rgba(0,0,0,0.15)",
                        cursor: "pointer",
                        padding: 0,
                        boxShadow: selectedEdgeColor.toLowerCase() === presetColor.toLowerCase() ? "0 0 0 2px #fff, 0 0 0 3px #0ea5c6" : "none",
                      }}
                    />
                  ))}
                </div>
              </div>
              <label className="description-toggle inspector-apply-toggle" style={{ marginTop: 8 }}>
                <span><strong>Apply color to all lines</strong><small>Update every connection line stroke on the canvas.</small></span>
                <input
                  type="checkbox"
                  checked={applyColorToAll}
                  onChange={(event) => {
                    const isChecked = event.target.checked;
                    setApplyColorToAll(isChecked);
                    if (isChecked) {
                      setEdges((current) =>
                        current.map((edgeItem) => ({
                          ...edgeItem,
                          markerEnd: edgeItem.markerEnd
                            ? typeof edgeItem.markerEnd === "object"
                              ? { ...edgeItem.markerEnd, color: selectedEdgeColor }
                              : edgeItem.markerEnd
                            : { type: MarkerType.ArrowClosed, color: selectedEdgeColor },
                          style: {
                            ...edgeItem.style,
                            stroke: selectedEdgeColor,
                          },
                        })),
                      );
                    }
                  }}
                />
                <i aria-hidden="true" />
              </label>
            </fieldset>
            <div className="connection-summary">
              <span>{nodes.find((node) => node.id === selectedEdge.source)?.data.label}</span>
              <i>→</i>
              <span>{nodes.find((node) => node.id === selectedEdge.target)?.data.label}</span>
            </div>
            <button className="reset-connection-route" onClick={resetSelectedEdgeBend}>
              <Route size={16} /> Reset line route
            </button>
            {((selectedEdge.data as { labelPosition?: EdgeBend } | undefined)?.labelPosition) ? (
              <button
                type="button"
                className="reset-label-position"
                onClick={() => updateEdgeLabelPosition(selectedEdge.id, undefined)}
              >
                <RotateCcw size={15} /> Center label on line
              </button>
            ) : null}
            <button className="delete-connection" onClick={removeSelectedEdge}>
              <Trash2 size={16} />
              Remove connection
            </button>
            <div className="inspector-tip">
              <CircleHelp size={16} />
              Create a new line by dragging from a node dot to another node dot. Select a line and press Delete to remove it quickly.
            </div>
          </div>
        ) : null}
      </aside>



      {deleteIntent ? (
        <div className="creator-backdrop" onMouseDown={() => setDeleteIntent(null)}>
          <form
            className="node-creator delete-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-page-title"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              confirmPageDeletion();
            }}
          >
            <div className="inspector-head danger-head">
              <div>
                <span>
                  {deleteIntent.mode === "trash" ? "MOVE TO TRASH" : "PERMANENT DELETION"}
                </span>
                <strong id="delete-page-title">
                  {deleteIntent.mode === "trash"
                    ? "Confirm page deletion"
                    : "Delete this page forever?"}
                </strong>
              </div>
              <button type="button" aria-label="Cancel deletion" onClick={() => setDeleteIntent(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="delete-confirm-body">
              <div className="delete-warning">
                <Trash2 size={18} />
                <p>
                  {deleteIntent.mode === "trash"
                    ? "The page and its full diagram will be kept in Trash so you can restore it later."
                    : "This permanently removes the page, nodes, and connections. This action cannot be undone."}
                </p>
              </div>
              <label>
                <span>
                  Type <strong>{deleteIntent.page.name.trim() || "Untitled page"}</strong> to confirm
                </span>
                <input
                  autoFocus
                  value={deleteConfirmation}
                  onChange={(event) => setDeleteConfirmation(event.target.value)}
                  autoComplete="off"
                />
              </label>
              <div className="delete-confirm-actions">
                <button type="button" className="cancel-delete" onClick={() => setDeleteIntent(null)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="confirm-delete"
                  disabled={
                    deleteConfirmation !==
                    (deleteIntent.page.name.trim() || "Untitled page")
                  }
                >
                  <Trash2 size={15} />
                  {deleteIntent.mode === "trash" ? "Move page to Trash" : "Permanently delete page"}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}
      {docsExportOpen ? (
        <div className="creator-backdrop" onMouseDown={() => setDocsExportOpen(false)}>
          <section
            className="node-creator docs-export-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="docs-export-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="inspector-head">
              <div>
                <span>DOCUMENT EXPORT</span>
                <strong id="docs-export-title">Preview and customize your document PNG</strong>
              </div>
              <button
                type="button"
                aria-label="Close document export"
                onClick={() => setDocsExportOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="creator-body docs-export-body">
              <div className="docs-preview-workspace">
                <section className="docs-preview-panel" aria-label="Document export preview">
                  <div className="docs-preview-head">
                    <div>
                      <span>LIVE PREVIEW</span>
                      <strong>{docsExportMode === "full-design" ? "Tight crop" : docsPaperSizes[docsExportMode].label}</strong>
                    </div>
                    <div className="docs-preview-toolbar">
                      {docsExportMode !== "full-design" && <small>Fit to page</small>}
                      <button type="button" aria-label="Zoom preview out" onClick={() => changeDocsInspectZoom(-0.2)} disabled={!docsPreviewReady}>
                        <ZoomOut size={13} />
                      </button>
                      <output aria-label="Preview zoom">{Math.round(docsInspectZoom * 100)}%</output>
                      <button type="button" aria-label="Zoom preview in" onClick={() => changeDocsInspectZoom(0.2)} disabled={!docsPreviewReady}>
                        <ZoomIn size={13} />
                      </button>
                      <button type="button" className="fit-preview" onClick={fitDocsPreview} disabled={!docsPreviewReady}>
                        <Maximize2 size={12} /> Fit
                      </button>
                    </div>
                  </div>
                  <div
                    className={`docs-preview-stage ${docsPreviewReady ? "is-draggable" : ""}`}
                    onPointerDown={startDocsPreviewDrag}
                    onPointerMove={moveDocsPreviewDrag}
                    onPointerUp={stopDocsPreviewDrag}
                    onPointerCancel={stopDocsPreviewDrag}
                    onLostPointerCapture={() => { docsPreviewDrag.current = null; }}
                    onWheel={zoomDocsPreview}
                  >
                    <div
                      className={`docs-preview-image-shell ${docsPreviewReady ? "" : "is-empty"}`}
                      style={{ transform: `translate(${docsPreviewPan.x}px, ${docsPreviewPan.y}px) scale(${docsInspectZoom})` }}
                    >
                      <canvas
                        ref={docsPreviewCanvasRef}
                        role="img"
                        aria-label="Preview of the document PNG export"
                      />
                    </div>
                    {!docsPreviewReady ? (
                      <div className="docs-preview-loading">
                        {docsPreviewing ? <LoaderCircle className="spin" size={18} /> : <FileText size={18} />}
                        <span>{docsPreviewing ? "Updating preview…" : "Preview unavailable"}</span>
                      </div>
                    ) : null}
                    {docsPreviewing && docsPreviewReady ? (
                      <span className="preview-refreshing">
                        <LoaderCircle className="spin" size={13} /> Updating
                      </span>
                    ) : null}
                    {docsPreviewReady ? (
                      <span className="preview-drag-hint">Drag to inspect · scroll to zoom</span>
                    ) : null}
                  </div>
                </section>
                <section className="docs-customize-panel" aria-label="Export customization">
                  <div className="docs-settings-head">
                    <span>CUSTOMIZE</span>
                    <strong>Document appearance</strong>
                  </div>
                  <label className="docs-range-control docs-paper-control">
                    <strong>Page format</strong>
                    <select
                      value={docsExportMode}
                      onChange={(event) => {
                        setDocsPreviewReady(false);
                        setDocsExportMode(event.target.value as DocsExportMode);
                        fitDocsPreview();
                      }}
                    >
                      <option value="landscape-letter">Letter landscape</option>
                      <option value="landscape-a4">A4 landscape</option>
                      <option value="full-design">Tight crop</option>
                    </select>
                    {docsExportMode !== "full-design" && <small>Place the image upright on a landscape page.</small>}
                  </label>
                  <label className="description-toggle">
                    <span>
                      <strong>Show titles</strong>
                      <small>
                        {docsShowTitles ? "Component and decision names" : "Titles are hidden"}
                      </small>
                    </span>
                    <input
                      type="checkbox"
                      checked={docsShowTitles}
                      onChange={(event) => setDocsShowTitles(event.target.checked)}
                    />
                    <i aria-hidden="true" />
                  </label>
                  <label className="description-toggle">
                    <span>
                      <strong>Show descriptions</strong>
                      <small>
                        {docsShowDescriptions ? "Secondary component text" : "Descriptions are hidden"}
                      </small>
                    </span>
                    <input
                      type="checkbox"
                      checked={docsShowDescriptions}
                      onChange={(event) => setDocsShowDescriptions(event.target.checked)}
                    />
                    <i aria-hidden="true" />
                  </label>
                  {docsExportMode === "full-design" && <label className="docs-range-control">
                    <span>
                      <strong>Export zoom</strong>
                      <output>{Math.round(docsExportZoom * 100)}%</output>
                    </span>
                    <input
                      type="range"
                      min="0.7"
                      max="1.3"
                      step="0.05"
                      value={docsExportZoom}
                      onChange={(event) => setDocsExportZoom(Number(event.target.value))}
                    />
                    <small>Zoom above 100% may crop the outer edges.</small>
                  </label>}
                </section>
              </div>
              <button
                className="create-node-submit"
                type="button"
                disabled={exporting || docsPreviewing || !docsPreviewReady}
                onClick={() => void exportDocsPng()}
              >
                {exporting ? <LoaderCircle className="spin" size={16} /> : <Download size={16} />}
                {exporting ? "Exporting…" : "Export this preview"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
      {exportNotice ? (
        <div className="export-notice" role="status" aria-live="polite">
          {exporting ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
          {exportNotice}
        </div>
      ) : null}
    </main>
  );
}

export default function ArchitectureFlow() {
  const [screen, setScreen] = useState<"home" | "workspace">("home");

  if (screen === "home") {
    return <DashboardHome onOpenWorkspace={() => setScreen("workspace")} />;
  }

  return (
    <ReactFlowProvider>
      <FlowWorkspace onGoHome={() => setScreen("home")} />
    </ReactFlowProvider>
  );
}

import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  LucideBookOpen,
  LucideBox,
  LucideBrain,
  LucideCheck,
  LucideChevronLeft,
  LucideDatabase,
  LucideDownload,
  LucideFastForward,
  LucideGauge,
  LucideHistory,
  LucidePause,
  LucidePlay,
  LucideRefreshCcw,
  LucideRotate3d,
  LucideSave,
  LucideSparkles,
  LucideStepForward,
  LucideUpload,
  LucideWifi,
  LucideWifiOff,
  LucideZap
} from '@lucide/angular';
import * as THREE from 'three';

type ModelKey = 'life' | 'rule30' | 'rule110' | 'langton' | 'brian';
type NeighborType = 'moore' | 'vonNeumann';
type BackendStatus = 'checking' | 'online' | 'offline';

interface AntState {
  row: number;
  col: number;
  dir: number;
}

interface Snapshot {
  cells: number[][];
  generation: number;
  ant: AntState;
}

interface ModelDefinition {
  key: ModelKey;
  name: string;
  family: string;
  summary: string;
  states: string[];
  color: string;
  templates: string[];
}

interface Lesson {
  title: string;
  model: ModelKey;
  focus: string;
  detail: string;
}

interface TestScenario {
  id: string;
  title: string;
  model: ModelKey;
  template: string;
  steps: number;
  target: string;
}

interface TestResult {
  passed: boolean;
  message: string;
  source: 'backend' | 'local';
}

interface SavedPattern {
  id?: number;
  title: string;
  username: string;
  modelKey: ModelKey;
  ruleConfig: string;
  cells: number[][];
  generation: number;
  createdAt?: string;
  updatedAt?: string;
}

const ROWS = 36;
const COLS = 54;

const MODEL_LIBRARY: ModelDefinition[] = [
  {
    key: 'life',
    name: '生命游戏',
    family: '二维二状态',
    summary: 'B3/S23 规则展示局部邻居如何生成滑翔机、振荡子和稳定结构。',
    states: ['死亡', '存活'],
    color: '#16836a',
    templates: ['滑翔机', '闪烁子', '方块', '轻型飞船', '脉冲星']
  },
  {
    key: 'rule30',
    name: 'Rule 30',
    family: '一维规则号',
    summary: '从单个种子产生类随机纹理，适合观察简单规则形成复杂图案。',
    states: ['0', '1'],
    color: '#d95f3d',
    templates: ['单点种子', '随机序列', '双点种子']
  },
  {
    key: 'rule110',
    name: 'Rule 110',
    family: '一维规则号',
    summary: '典型的可计算一维元胞自动机，包含移动粒子和碰撞结构。',
    states: ['0', '1'],
    color: '#3569a8',
    templates: ['单点种子', '随机序列', '稀疏粒子']
  },
  {
    key: 'langton',
    name: '兰顿蚂蚁',
    family: '二维智能体',
    summary: '蚂蚁根据所在颜色转向、翻转格子并移动，后期形成高速通道。',
    states: ['白格', '黑格'],
    color: '#8b5a2b',
    templates: ['中心蚂蚁', '随机黑格', '十字路口']
  },
  {
    key: 'brian',
    name: 'Brian’s Brain',
    family: '二维三状态',
    summary: '死亡、激发、衰退三状态形成传播波前，展示多状态规则。',
    states: ['死亡', '激发', '衰退'],
    color: '#6f51b5',
    templates: ['随机火花', '波源', '双波源']
  }
];

const LESSONS: Lesson[] = [
  {
    title: '邻居计数',
    model: 'life',
    focus: '选中一个格子后，观察其八邻域存活数量。',
    detail: '生命游戏中，死亡格恰有 3 个存活邻居时诞生；存活格有 2 或 3 个邻居时保留。'
  },
  {
    title: '规则号编码',
    model: 'rule30',
    focus: '查看一维三元邻域 111 到 000 对应的下一状态。',
    detail: '规则号是 8 位二进制表，Rule 30 的二进制为 00011110。'
  },
  {
    title: '涌现粒子',
    model: 'rule110',
    focus: '连续运行后观察局部三角结构和移动粒子。',
    detail: 'Rule 110 虽只有二状态和局部规则，却具备复杂计算行为。'
  },
  {
    title: '智能体反馈',
    model: 'langton',
    focus: '蚂蚁翻转环境，环境又决定蚂蚁下一步方向。',
    detail: '局部反馈经过足够代数后形成稳定公路，是涌现现象的直观案例。'
  },
  {
    title: '多状态波前',
    model: 'brian',
    focus: '激发态只持续一代，随后进入衰退态再回到死亡态。',
    detail: '多状态规则能表达传播、恢复和碰撞，比二状态模型更接近反应扩散系统。'
  }
];

const TESTS: TestScenario[] = [
  {
    id: 'life-block',
    title: '稳定结构：方块',
    model: 'life',
    template: '方块',
    steps: 3,
    target: '方块在 3 代后保持不变。'
  },
  {
    id: 'life-blinker',
    title: '振荡结构：闪烁子',
    model: 'life',
    template: '闪烁子',
    steps: 2,
    target: '闪烁子在 2 代后回到初始方向。'
  },
  {
    id: 'rule30-seed',
    title: 'Rule 30 单点演化',
    model: 'rule30',
    template: '单点种子',
    steps: 8,
    target: '第 8 行与规则号计算结果一致。'
  },
  {
    id: 'rule110-particles',
    title: 'Rule 110 粒子演化',
    model: 'rule110',
    template: '稀疏粒子',
    steps: 10,
    target: '10 代后局部粒子结构正确。'
  },
  {
    id: 'langton-first-loop',
    title: '兰顿蚂蚁前 12 步',
    model: 'langton',
    template: '中心蚂蚁',
    steps: 12,
    target: '蚂蚁位置、方向和黑格数量与规则一致。'
  }
];

function createGrid(rows = ROWS, cols = COLS, fill = 0): number[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill));
}

function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

function cloneAnt(ant: AntState): AntState {
  return { row: ant.row, col: ant.col, dir: ant.dir };
}

function wrap(value: number, max: number): number {
  return (value + max) % max;
}

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    FormsModule,
    LucideBookOpen,
    LucideBox,
    LucideBrain,
    LucideCheck,
    LucideChevronLeft,
    LucideDatabase,
    LucideDownload,
    LucideFastForward,
    LucideGauge,
    LucideHistory,
    LucidePause,
    LucidePlay,
    LucideRefreshCcw,
    LucideRotate3d,
    LucideSave,
    LucideSparkles,
    LucideStepForward,
    LucideUpload,
    LucideWifi,
    LucideWifiOff,
    LucideZap
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements AfterViewInit, OnDestroy {
  @ViewChild('mainCanvas') private mainCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('threeCanvas') private threeCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;

  private readonly http = inject(HttpClient);

  readonly models = MODEL_LIBRARY;
  readonly lessons = LESSONS;
  readonly tests = TESTS;

  username = 'demo';
  activeModel: ModelKey = 'life';
  activeTab: 'learn' | 'tests' | 'three' | 'storage' = 'learn';
  neighborType: NeighborType = 'moore';
  survivalRule = '2,3';
  birthRule = '3';
  ruleNumber = 30;
  speed = 6;
  generation = 0;
  cells: number[][] = createGrid();
  previousCells: number[][] = createGrid();
  selectedCell = { row: Math.floor(ROWS / 2), col: Math.floor(COLS / 2) };
  ant: AntState = { row: Math.floor(ROWS / 2), col: Math.floor(COLS / 2), dir: 0 };
  history: Snapshot[] = [];
  running = false;
  backendStatus: BackendStatus = 'checking';
  toast = '';
  lastSaved = '';
  patternTitle = '课堂演示模式';
  savedPatterns: SavedPattern[] = [];
  testResults: Record<string, TestResult> = {};

  private timer: ReturnType<typeof setInterval> | null = null;
  private autosaveTimer: ReturnType<typeof setTimeout> | null = null;
  private dragValue: number | null = null;
  private dbPromise?: Promise<IDBDatabase>;
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private voxelGroup?: THREE.Group;
  private animationFrame = 0;

  constructor() {
    if (window.location.hash === '#three') {
      this.activeTab = 'three';
    }
    this.applyTemplate('滑翔机', false);
  }

  ngAfterViewInit(): void {
    void this.loadLocalSession();
    this.pingBackend();
    window.setTimeout(() => {
      this.draw();
      this.initThree();
      this.renderThreeHistory();
    }, 0);
  }

  ngOnDestroy(): void {
    this.pause();
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
    }
    cancelAnimationFrame(this.animationFrame);
    this.renderer?.dispose();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.draw();
    this.resizeThree();
  }

  get activeDefinition(): ModelDefinition {
    return this.models.find((model) => model.key === this.activeModel) ?? this.models[0];
  }

  get activeLessons(): Lesson[] {
    return this.lessons.filter((lesson) => lesson.model === this.activeModel);
  }

  get isOneDimensional(): boolean {
    return this.activeModel === 'rule30' || this.activeModel === 'rule110';
  }

  get liveCount(): number {
    return this.cells.flat().filter((value) => value > 0).length;
  }

  get selectedValue(): number {
    return this.cells[this.selectedCell.row]?.[this.selectedCell.col] ?? 0;
  }

  get stateLabel(): string {
    return this.activeDefinition.states[this.selectedValue] ?? String(this.selectedValue);
  }

  get selectedNeighborCount(): number {
    if (this.isOneDimensional) {
      const row = this.cells[this.selectedCell.row] ?? this.cells[0];
      const left = row[wrap(this.selectedCell.col - 1, COLS)] ?? 0;
      const center = row[this.selectedCell.col] ?? 0;
      const right = row[wrap(this.selectedCell.col + 1, COLS)] ?? 0;
      return left * 4 + center * 2 + right;
    }
    return this.countActiveNeighbors(this.cells, this.selectedCell.row, this.selectedCell.col, this.neighborType);
  }

  get ruleExplanation(): string {
    if (this.activeModel === 'life') {
      const alive = this.selectedValue === 1;
      const count = this.selectedNeighborCount;
      const survives = this.parseRuleSet(this.survivalRule).has(count);
      const born = this.parseRuleSet(this.birthRule).has(count);
      const next = alive ? survives : born;
      return `当前格${alive ? '存活' : '死亡'}，邻居数 ${count}，下一代为${next ? '存活' : '死亡'}。`;
    }
    if (this.activeModel === 'brian') {
      const count = this.countActiveNeighbors(this.cells, this.selectedCell.row, this.selectedCell.col, 'moore');
      const next = this.selectedValue === 0 && count === 2 ? 1 : this.selectedValue === 1 ? 2 : 0;
      return `激发邻居数 ${count}，三状态更新后为${this.activeDefinition.states[next]}。`;
    }
    if (this.activeModel === 'langton') {
      return this.selectedValue === 0 ? '蚂蚁位于白格时右转、翻黑并前进。' : '蚂蚁位于黑格时左转、翻白并前进。';
    }
    const rule = this.activeModel === 'rule30' ? 30 : 110;
    const next = (rule >> this.selectedNeighborCount) & 1;
    return `三元邻域编码 ${this.selectedNeighborCount.toString(2).padStart(3, '0')}，Rule ${rule} 输出 ${next}。`;
  }

  get backendLabel(): string {
    if (this.backendStatus === 'online') {
      return '后端在线';
    }
    if (this.backendStatus === 'offline') {
      return '离线演示';
    }
    return '检测后端';
  }

  get ruleTable(): Array<{ pattern: string; output: number }> {
    if (!this.isOneDimensional) {
      return [];
    }
    const rule = this.activeModel === 'rule30' ? 30 : 110;
    return [7, 6, 5, 4, 3, 2, 1, 0].map((code) => ({
      pattern: code.toString(2).padStart(3, '0'),
      output: (rule >> code) & 1
    }));
  }

  setModel(model: ModelKey): void {
    if (this.activeModel === model) {
      return;
    }
    this.pause();
    this.activeModel = model;
    this.ruleNumber = model === 'rule110' ? 110 : 30;
    this.patternTitle = `${this.activeDefinition.name}演示`;
    this.applyTemplate(this.activeDefinition.templates[0]);
  }

  setTab(tab: 'learn' | 'tests' | 'three' | 'storage'): void {
    this.activeTab = tab;
    if (tab === 'three') {
      window.setTimeout(() => {
        if (!this.renderer) {
          this.initThree();
        }
        this.resizeThree();
        this.renderThreeHistory();
      }, 0);
    }
  }

  reset(redraw = true): void {
    this.pause();
    this.history = [];
    this.generation = 0;
    this.previousCells = createGrid();
    this.applyTemplate(this.activeDefinition.templates[0], redraw);
  }

  randomize(): void {
    this.pause();
    this.previousCells = cloneGrid(this.cells);
    this.history = [];
    this.generation = 0;
    this.cells = createGrid();
    if (this.activeModel === 'brian') {
      this.cells = createGrid().map((row) => row.map(() => (Math.random() < 0.12 ? 1 : Math.random() < 0.05 ? 2 : 0)));
    } else if (this.isOneDimensional) {
      this.cells[0] = this.cells[0].map(() => (Math.random() < 0.5 ? 1 : 0));
    } else if (this.activeModel === 'langton') {
      this.cells = createGrid().map((row) => row.map(() => (Math.random() < 0.12 ? 1 : 0)));
      this.ant = { row: Math.floor(ROWS / 2), col: Math.floor(COLS / 2), dir: 0 };
    } else {
      this.cells = createGrid().map((row) => row.map(() => (Math.random() < 0.28 ? 1 : 0)));
    }
    this.afterStateChange('已随机生成初始状态');
  }

  applyTemplate(template: string, redraw = true): void {
    this.pause();
    this.history = [];
    this.generation = 0;
    this.previousCells = cloneGrid(this.cells);
    this.cells = createGrid();
    this.ant = { row: Math.floor(ROWS / 2), col: Math.floor(COLS / 2), dir: 0 };

    const midRow = Math.floor(ROWS / 2);
    const midCol = Math.floor(COLS / 2);
    const put = (points: Array<[number, number]>, value = 1): void => {
      for (const [dr, dc] of points) {
        const row = midRow + dr;
        const col = midCol + dc;
        if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
          this.cells[row][col] = value;
        }
      }
    };

    if (this.activeModel === 'life') {
      if (template === '方块') put([[0, 0], [0, 1], [1, 0], [1, 1]]);
      else if (template === '闪烁子') put([[0, -1], [0, 0], [0, 1]]);
      else if (template === '轻型飞船') put([[0, -2], [0, 1], [1, 2], [2, -2], [2, 2], [3, -1], [3, 0], [3, 1], [3, 2]]);
      else if (template === '脉冲星') put(this.pulsarPoints());
      else put([[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]]);
    } else if (this.activeModel === 'rule30' || this.activeModel === 'rule110') {
      if (template === '随机序列') {
        this.cells[0] = this.cells[0].map(() => (Math.random() < 0.45 ? 1 : 0));
      } else if (template === '双点种子') {
        this.cells[0][midCol - 2] = 1;
        this.cells[0][midCol + 2] = 1;
      } else if (template === '稀疏粒子') {
        [-12, -8, -7, -1, 0, 5, 11, 13].forEach((offset) => (this.cells[0][midCol + offset] = 1));
      } else {
        this.cells[0][midCol] = 1;
      }
    } else if (this.activeModel === 'langton') {
      if (template === '随机黑格') {
        this.cells = createGrid().map((row) => row.map(() => (Math.random() < 0.1 ? 1 : 0)));
      } else if (template === '十字路口') {
        for (let offset = -6; offset <= 6; offset++) {
          this.cells[midRow][midCol + offset] = 1;
          this.cells[midRow + offset][midCol] = 1;
        }
      }
    } else if (this.activeModel === 'brian') {
      if (template === '波源') put([[0, 0], [0, 1], [1, 0], [1, 1]], 1);
      else if (template === '双波源') put([[0, -6], [0, -5], [1, -6], [1, -5], [0, 6], [0, 7], [1, 6], [1, 7]], 1);
      else this.cells = createGrid().map((row) => row.map(() => (Math.random() < 0.09 ? 1 : 0)));
    }

    this.patternTitle = `${this.activeDefinition.name}-${template}`;
    if (redraw) {
      this.afterStateChange(`已载入模板：${template}`);
    }
  }

  stepForward(showToast = false): void {
    this.history.push({ cells: cloneGrid(this.cells), generation: this.generation, ant: cloneAnt(this.ant) });
    if (this.history.length > 90) {
      this.history.shift();
    }
    this.previousCells = cloneGrid(this.cells);

    if (this.activeModel === 'life') {
      this.cells = this.stepLife(this.cells);
    } else if (this.activeModel === 'rule30' || this.activeModel === 'rule110') {
      this.cells = this.stepRuleNumber(this.cells, this.activeModel === 'rule30' ? 30 : 110);
    } else if (this.activeModel === 'langton') {
      this.cells = this.stepLangton(this.cells);
    } else {
      this.cells = this.stepBrian(this.cells);
    }
    this.generation += 1;
    this.afterStateChange(showToast ? '已单步演化' : '');
  }

  play(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.timer = setInterval(() => this.stepForward(), this.intervalMs());
  }

  pause(): void {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  togglePlay(): void {
    if (this.running) {
      this.pause();
    } else {
      this.play();
    }
  }

  speedChanged(): void {
    if (this.running) {
      this.pause();
      this.play();
    }
  }

  undo(): void {
    const snapshot = this.history.pop();
    if (!snapshot) {
      this.showToast('没有可回退的历史状态');
      return;
    }
    this.pause();
    this.previousCells = cloneGrid(this.cells);
    this.cells = cloneGrid(snapshot.cells);
    this.generation = snapshot.generation;
    this.ant = cloneAnt(snapshot.ant);
    this.afterStateChange('已回退一代');
  }

  onCanvasDown(event: MouseEvent): void {
    const target = this.mapPointerToCell(event);
    if (!target) {
      return;
    }
    this.pause();
    this.previousCells = cloneGrid(this.cells);
    this.selectedCell = target;
    this.dragValue = this.nextCellValue(this.cells[target.row][target.col]);
    this.cells[target.row][target.col] = this.dragValue;
    this.afterStateChange('');
  }

  onCanvasMove(event: MouseEvent): void {
    if (this.dragValue === null || event.buttons !== 1) {
      return;
    }
    const target = this.mapPointerToCell(event);
    if (!target) {
      return;
    }
    this.selectedCell = target;
    this.cells[target.row][target.col] = this.dragValue;
    this.afterStateChange('');
  }

  onCanvasUp(): void {
    this.dragValue = null;
  }

  loadScenario(test: TestScenario): void {
    this.setModel(test.model);
    this.applyTemplate(test.template);
    this.activeTab = 'tests';
    this.showToast(`测试场景已载入：${test.title}`);
  }

  runScenario(test: TestScenario): void {
    this.loadScenario(test);
    for (let i = 0; i < test.steps; i += 1) {
      this.stepForward();
    }
    this.submitTest(test);
  }

  submitTest(test: TestScenario): void {
    const localPassed = this.evaluateTest(test);
    const localMessage = localPassed ? '结果正确，已达到预期演化状态。' : '结果未匹配目标状态，可重置场景后重试。';
    this.testResults[test.id] = { passed: localPassed, message: localMessage, source: 'local' };
    const payload = {
      username: this.username || 'demo',
      modelKey: this.activeModel,
      generation: this.generation,
      cells: this.cells,
      ant: this.ant
    };
    this.http.post<TestResult>(`${this.apiBase}/tests/${test.id}/submit`, payload).subscribe({
      next: (result) => {
        this.backendStatus = 'online';
        this.testResults[test.id] = { ...result, source: 'backend' };
        this.showToast(result.message);
      },
      error: () => {
        this.backendStatus = 'offline';
        this.showToast(localMessage);
      }
    });
  }

  savePattern(): void {
    const pattern: SavedPattern = {
      title: this.patternTitle || `${this.activeDefinition.name}-${this.generation}`,
      username: this.username || 'demo',
      modelKey: this.activeModel,
      ruleConfig: this.currentRuleConfig(),
      cells: cloneGrid(this.cells),
      generation: this.generation
    };
    void this.saveLocalPattern(pattern);
    this.http.post<SavedPattern>(`${this.apiBase}/patterns`, pattern).subscribe({
      next: (saved) => {
        this.backendStatus = 'online';
        this.savedPatterns = [saved, ...this.savedPatterns.filter((item) => item.id !== saved.id)].slice(0, 8);
        this.showToast('模式已保存到后端和 IndexedDB');
      },
      error: () => {
        this.backendStatus = 'offline';
        this.showToast('后端不可用，已保存到 IndexedDB');
      }
    });
  }

  exportPattern(): void {
    const data = {
      title: this.patternTitle,
      modelKey: this.activeModel,
      ruleConfig: this.currentRuleConfig(),
      generation: this.generation,
      ant: this.ant,
      cells: this.cells
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${this.patternTitle || 'cellular-pattern'}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  openImportDialog(): void {
    this.fileInput?.nativeElement.click();
  }

  importPattern(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result)) as Partial<SavedPattern> & { ant?: AntState; modelKey?: ModelKey };
        if (!data.cells || !data.modelKey) {
          throw new Error('invalid file');
        }
        this.pause();
        this.activeModel = data.modelKey;
        this.cells = cloneGrid(data.cells);
        this.generation = data.generation ?? 0;
        this.ant = data.ant ?? { row: Math.floor(ROWS / 2), col: Math.floor(COLS / 2), dir: 0 };
        this.patternTitle = data.title ?? '导入模式';
        this.afterStateChange('已导入模板文件');
      } catch {
        this.showToast('导入失败：文件格式不正确');
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  }

  loadSavedPattern(pattern: SavedPattern): void {
    this.pause();
    this.activeModel = pattern.modelKey;
    this.cells = cloneGrid(pattern.cells);
    this.generation = pattern.generation;
    this.patternTitle = pattern.title;
    this.afterStateChange(`已载入：${pattern.title}`);
  }

  private stepLife(grid: number[][]): number[][] {
    const next = createGrid();
    const survival = this.parseRuleSet(this.survivalRule);
    const birth = this.parseRuleSet(this.birthRule);
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const alive = grid[row][col] === 1;
        const count = this.countActiveNeighbors(grid, row, col, this.neighborType);
        next[row][col] = alive ? (survival.has(count) ? 1 : 0) : birth.has(count) ? 1 : 0;
      }
    }
    return next;
  }

  private stepRuleNumber(grid: number[][], rule: number): number[][] {
    const next = cloneGrid(grid);
    const sourceRowIndex = Math.min(this.generation, ROWS - 1);
    const source = grid[sourceRowIndex];
    const row = source.map((_, col) => {
      const left = source[wrap(col - 1, COLS)] ? 1 : 0;
      const center = source[col] ? 1 : 0;
      const right = source[wrap(col + 1, COLS)] ? 1 : 0;
      const code = left * 4 + center * 2 + right;
      return (rule >> code) & 1;
    });
    if (this.generation + 1 < ROWS) {
      next[this.generation + 1] = row;
      return next;
    }
    return [...grid.slice(1), row];
  }

  private stepLangton(grid: number[][]): number[][] {
    const next = cloneGrid(grid);
    const value = next[this.ant.row][this.ant.col];
    this.ant.dir = value === 0 ? wrap(this.ant.dir + 1, 4) : wrap(this.ant.dir - 1, 4);
    next[this.ant.row][this.ant.col] = value === 0 ? 1 : 0;
    const moves = [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1]
    ];
    const [dr, dc] = moves[this.ant.dir];
    this.ant.row = wrap(this.ant.row + dr, ROWS);
    this.ant.col = wrap(this.ant.col + dc, COLS);
    return next;
  }

  private stepBrian(grid: number[][]): number[][] {
    const next = createGrid();
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        if (grid[row][col] === 1) next[row][col] = 2;
        else if (grid[row][col] === 2) next[row][col] = 0;
        else next[row][col] = this.countActiveNeighbors(grid, row, col, 'moore') === 2 ? 1 : 0;
      }
    }
    return next;
  }

  private countActiveNeighbors(grid: number[][], row: number, col: number, type: NeighborType): number {
    const offsets =
      type === 'moore'
        ? [
            [-1, -1],
            [-1, 0],
            [-1, 1],
            [0, -1],
            [0, 1],
            [1, -1],
            [1, 0],
            [1, 1]
          ]
        : [
            [-1, 0],
            [0, -1],
            [0, 1],
            [1, 0]
          ];
    return offsets.reduce((sum, [dr, dc]) => sum + (grid[wrap(row + dr, ROWS)][wrap(col + dc, COLS)] === 1 ? 1 : 0), 0);
  }

  private evaluateTest(test: TestScenario): boolean {
    if (this.activeModel !== test.model || this.generation !== test.steps) {
      return false;
    }
    const expected = this.expectedSnapshot(test);
    return this.sameGrid(this.cells, expected.cells) && this.sameAnt(this.ant, expected.ant);
  }

  private expectedSnapshot(test: TestScenario): Snapshot {
    const currentModel = this.activeModel;
    const currentCells = cloneGrid(this.cells);
    const currentGeneration = this.generation;
    const currentAnt = cloneAnt(this.ant);
    const currentHistory = [...this.history];

    this.activeModel = test.model;
    this.applyTemplate(test.template, false);
    for (let i = 0; i < test.steps; i += 1) {
      if (test.model === 'life') this.cells = this.stepLife(this.cells);
      else if (test.model === 'rule30') this.cells = this.stepRuleNumber(this.cells, 30);
      else if (test.model === 'rule110') this.cells = this.stepRuleNumber(this.cells, 110);
      else if (test.model === 'langton') this.cells = this.stepLangton(this.cells);
      else this.cells = this.stepBrian(this.cells);
      this.generation += 1;
    }
    const expected = { cells: cloneGrid(this.cells), generation: this.generation, ant: cloneAnt(this.ant) };

    this.activeModel = currentModel;
    this.cells = currentCells;
    this.generation = currentGeneration;
    this.ant = currentAnt;
    this.history = currentHistory;
    return expected;
  }

  private sameGrid(a: number[][], b: number[][]): boolean {
    if (a.length !== b.length) return false;
    return a.every((row, rowIndex) => row.every((cell, colIndex) => cell === b[rowIndex][colIndex]));
  }

  private sameAnt(a: AntState, b: AntState): boolean {
    if (this.activeModel !== 'langton') {
      return true;
    }
    return a.row === b.row && a.col === b.col && a.dir === b.dir;
  }

  private parseRuleSet(value: string): Set<number> {
    const parsed = value
      .split(',')
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isInteger(item) && item >= 0 && item <= 8);
    return new Set(parsed.length ? parsed : [3]);
  }

  private intervalMs(): number {
    return Math.max(60, 780 - this.speed * 80);
  }

  private nextCellValue(value: number): number {
    if (this.activeModel === 'brian') {
      return (value + 1) % 3;
    }
    return value === 0 ? 1 : 0;
  }

  private mapPointerToCell(event: MouseEvent): { row: number; col: number } | null {
    const canvas = this.mainCanvas?.nativeElement;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor(((event.clientX - rect.left) / rect.width) * COLS);
    const row = Math.floor(((event.clientY - rect.top) / rect.height) * ROWS);
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
      return null;
    }
    return { row, col };
  }

  draw(): void {
    const canvas = this.mainCanvas?.nativeElement;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 900;
    const height = rect.height || 600;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#f8faf7';
    ctx.fillRect(0, 0, width, height);
    const cellW = width / COLS;
    const cellH = height / ROWS;
    const palette = this.palette();
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const value = this.cells[row][col];
        const changed = this.previousCells[row]?.[col] !== value;
        ctx.fillStyle = palette[value] ?? palette[0];
        ctx.fillRect(col * cellW, row * cellH, Math.ceil(cellW), Math.ceil(cellH));
        if (changed && value > 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fillRect(col * cellW, row * cellH, Math.ceil(cellW), Math.ceil(cellH));
        }
      }
    }
    ctx.strokeStyle = 'rgba(35, 50, 48, 0.08)';
    ctx.lineWidth = 1;
    const gridEvery = this.isOneDimensional ? 3 : 4;
    for (let col = 0; col <= COLS; col += gridEvery) {
      ctx.beginPath();
      ctx.moveTo(col * cellW, 0);
      ctx.lineTo(col * cellW, height);
      ctx.stroke();
    }
    for (let row = 0; row <= ROWS; row += gridEvery) {
      ctx.beginPath();
      ctx.moveTo(0, row * cellH);
      ctx.lineTo(width, row * cellH);
      ctx.stroke();
    }
    if (this.activeModel === 'langton') {
      this.drawAnt(ctx, cellW, cellH);
    }
    ctx.strokeStyle = '#f6a23d';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.selectedCell.col * cellW + 1, this.selectedCell.row * cellH + 1, Math.max(2, cellW - 2), Math.max(2, cellH - 2));
  }

  private drawAnt(ctx: CanvasRenderingContext2D, cellW: number, cellH: number): void {
    const x = this.ant.col * cellW + cellW / 2;
    const y = this.ant.row * cellH + cellH / 2;
    const radius = Math.min(cellW, cellH) * 0.42;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((Math.PI / 2) * this.ant.dir);
    ctx.fillStyle = '#e04f5f';
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.75, radius * 0.75);
    ctx.lineTo(0, radius * 0.38);
    ctx.lineTo(-radius * 0.75, radius * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  palette(): string[] {
    if (this.activeModel === 'brian') {
      return ['#edf2ef', '#2f9e8f', '#d78c35'];
    }
    if (this.activeModel === 'langton') {
      return ['#f8f1df', '#27343f'];
    }
    if (this.activeModel === 'rule30') {
      return ['#fff8ec', '#c64f32'];
    }
    if (this.activeModel === 'rule110') {
      return ['#eef5fb', '#2f6fba'];
    }
    return ['#edf4f0', '#1f8f6b'];
  }

  private afterStateChange(message: string): void {
    this.draw();
    this.renderThreeHistory();
    this.scheduleAutosave();
    if (message) {
      this.showToast(message);
    }
  }

  private showToast(message: string): void {
    this.toast = message;
    window.setTimeout(() => {
      if (this.toast === message) {
        this.toast = '';
      }
    }, 2600);
  }

  private currentRuleConfig(): string {
    if (this.activeModel === 'life') {
      return `B${this.birthRule}/S${this.survivalRule};${this.neighborType}`;
    }
    if (this.activeModel === 'rule30' || this.activeModel === 'rule110') {
      return `Rule ${this.activeModel === 'rule30' ? 30 : 110}`;
    }
    return this.activeDefinition.family;
  }

  private pulsarPoints(): Array<[number, number]> {
    const points: Array<[number, number]> = [];
    const coords = [-6, -1, 1, 6];
    const spans = [-4, -3, -2, 2, 3, 4];
    for (const row of coords) {
      for (const col of spans) points.push([row, col]);
    }
    for (const col of coords) {
      for (const row of spans) points.push([row, col]);
    }
    return points;
  }

  private get apiBase(): string {
    return window.location.port === '4200' ? 'http://localhost:8080/api' : '/api';
  }

  private pingBackend(): void {
    this.backendStatus = 'checking';
    this.http.get<{ status: string }>(`${this.apiBase}/health`).subscribe({
      next: () => {
        this.backendStatus = 'online';
        this.loadBackendPatterns();
      },
      error: () => {
        this.backendStatus = 'offline';
      }
    });
  }

  private loadBackendPatterns(): void {
    const username = encodeURIComponent(this.username || 'demo');
    this.http.get<SavedPattern[]>(`${this.apiBase}/patterns?username=${username}`).subscribe({
      next: (patterns) => (this.savedPatterns = patterns.slice(0, 8)),
      error: () => undefined
    });
  }

  private scheduleAutosave(): void {
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
    }
    this.autosaveTimer = setTimeout(() => {
      void this.idbSet('last-session', {
        username: this.username,
        activeModel: this.activeModel,
        cells: this.cells,
        generation: this.generation,
        ant: this.ant,
        patternTitle: this.patternTitle,
        ruleNumber: this.ruleNumber,
        survivalRule: this.survivalRule,
        birthRule: this.birthRule,
        neighborType: this.neighborType
      });
      this.lastSaved = new Date().toLocaleTimeString();
    }, 450);
  }

  private async loadLocalSession(): Promise<void> {
    const data = await this.idbGet<{
      username: string;
      activeModel: ModelKey;
      cells: number[][];
      generation: number;
      ant: AntState;
      patternTitle: string;
      ruleNumber: number;
      survivalRule: string;
      birthRule: string;
      neighborType: NeighborType;
    }>('last-session');
    if (!data?.cells) {
      return;
    }
    this.username = data.username || this.username;
    this.activeModel = data.activeModel || this.activeModel;
    this.cells = cloneGrid(data.cells);
    this.generation = data.generation ?? 0;
    this.ant = data.ant ?? this.ant;
    this.patternTitle = data.patternTitle ?? this.patternTitle;
    this.ruleNumber = data.ruleNumber ?? this.ruleNumber;
    this.survivalRule = data.survivalRule ?? this.survivalRule;
    this.birthRule = data.birthRule ?? this.birthRule;
    this.neighborType = data.neighborType ?? this.neighborType;
    this.draw();
    this.renderThreeHistory();
  }

  private async saveLocalPattern(pattern: SavedPattern): Promise<void> {
    const saved = await this.idbGet<SavedPattern[]>('saved-patterns');
    const next = [{ ...pattern, updatedAt: new Date().toISOString() }, ...(saved ?? [])].slice(0, 10);
    await this.idbSet('saved-patterns', next);
    this.savedPatterns = next;
  }

  private openDb(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open('cellular-learning-platform', 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('kv')) {
            db.createObjectStore('kv', { keyPath: 'key' });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    return this.dbPromise;
  }

  private async idbSet(key: string, value: unknown): Promise<void> {
    const db = await this.openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put({ key, value, updatedAt: new Date().toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  private async idbGet<T>(key: string): Promise<T | null> {
    const db = await this.openDb();
    return new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction('kv', 'readonly');
      const request = tx.objectStore('kv').get(key);
      request.onsuccess = () => resolve((request.result?.value as T) ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  private initThree(): void {
    const canvas = this.threeCanvas?.nativeElement;
    if (!canvas) {
      return;
    }
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color('#f7f6f1');
      this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
      this.camera.position.set(42, 38, 54);
      this.camera.lookAt(0, 0, 0);
      const ambient = new THREE.AmbientLight(0xffffff, 0.75);
      const directional = new THREE.DirectionalLight(0xffffff, 1.6);
      directional.position.set(18, 35, 25);
      this.scene.add(ambient, directional);
      this.resizeThree();
      const animate = (): void => {
        this.animationFrame = requestAnimationFrame(animate);
        if (this.voxelGroup) {
          this.voxelGroup.rotation.y += 0.003;
        }
        if (this.renderer && this.scene && this.camera) {
          this.renderer.render(this.scene, this.camera);
        }
      };
      animate();
    } catch {
      this.showToast('当前浏览器未启用 WebGL，3D 视图不可用');
    }
  }

  private resizeThree(): void {
    const canvas = this.threeCanvas?.nativeElement;
    if (!canvas || !this.renderer || !this.camera) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, rect.width || 520);
    const height = Math.max(240, rect.height || 320);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private renderThreeHistory(): void {
    if (!this.scene) {
      return;
    }
    if (this.voxelGroup) {
      this.scene.remove(this.voxelGroup);
      this.voxelGroup.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
    }

    const layers = [...this.history.slice(-10).map((snapshot) => snapshot.cells), this.cells];
    const group = new THREE.Group();
    const geometry = new THREE.BoxGeometry(0.78, 0.34, 0.78);
    const activeMaterial = new THREE.MeshStandardMaterial({ color: this.activeDefinition.color, roughness: 0.58, metalness: 0.08 });
    const secondMaterial = new THREE.MeshStandardMaterial({ color: '#d9923b', roughness: 0.62, metalness: 0.04 });
    const stride = Math.max(1, Math.ceil(Math.sqrt((ROWS * COLS * layers.length) / 1600)));
    layers.forEach((grid, layerIndex) => {
      for (let row = 0; row < ROWS; row += stride) {
        for (let col = 0; col < COLS; col += stride) {
          const value = grid[row][col];
          if (value <= 0) continue;
          const mesh = new THREE.Mesh(geometry, value === 2 ? secondMaterial : activeMaterial);
          mesh.position.set((col - COLS / 2) * 0.42, layerIndex * 0.72, (row - ROWS / 2) * 0.42);
          group.add(mesh);
        }
      }
    });
    group.position.y = -layers.length * 0.34;
    this.voxelGroup = group;
    this.scene.add(group);
  }
}

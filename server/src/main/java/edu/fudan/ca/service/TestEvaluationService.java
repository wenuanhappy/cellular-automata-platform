package edu.fudan.ca.service;

import edu.fudan.ca.dto.AntDto;
import edu.fudan.ca.dto.TestSubmissionRequest;
import edu.fudan.ca.dto.TestSubmissionResponse;
import edu.fudan.ca.mapper.TestAttemptMapper;
import edu.fudan.ca.model.TestAttemptEntity;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TestEvaluationService {
    private static final int ROWS = 36;
    private static final int COLS = 54;
    private static final List<Scenario> SCENARIOS = List.of(
        new Scenario("life-block", "稳定结构：方块", "life", "方块", 3, "方块在 3 代后保持不变。"),
        new Scenario("life-blinker", "振荡结构：闪烁子", "life", "闪烁子", 2, "闪烁子在 2 代后回到初始方向。"),
        new Scenario("rule30-seed", "Rule 30 单点演化", "rule30", "单点种子", 8, "第 8 行与规则号计算结果一致。"),
        new Scenario("rule110-particles", "Rule 110 粒子演化", "rule110", "稀疏粒子", 10, "10 代后局部粒子结构正确。"),
        new Scenario("langton-first-loop", "兰顿蚂蚁前 12 步", "langton", "中心蚂蚁", 12, "蚂蚁位置、方向和黑格数量与规则一致。")
    );
    private static final Map<String, Scenario> SCENARIO_MAP = SCENARIOS.stream().collect(Collectors.toMap(Scenario::id, Function.identity()));

    private final TestAttemptMapper testAttemptMapper;
    private final UserService userService;

    public TestEvaluationService(TestAttemptMapper testAttemptMapper, UserService userService) {
        this.testAttemptMapper = testAttemptMapper;
        this.userService = userService;
    }

    public static List<Scenario> scenarios() {
        return SCENARIOS;
    }

    @Transactional
    public TestSubmissionResponse evaluateAndRecord(String testId, TestSubmissionRequest request) {
        Scenario scenario = SCENARIO_MAP.get(testId);
        if (scenario == null) {
            throw new IllegalArgumentException("unknown test scenario: " + testId);
        }
        String username = userService.normalize(request.username());
        userService.ensureUser(username);
        Snapshot expected = expectedSnapshot(scenario);
        int[][] submitted = toGrid(request.cells());
        Ant submittedAnt = request.ant() == null ? new Ant(ROWS / 2, COLS / 2, 0) : new Ant(request.ant().row(), request.ant().col(), request.ant().dir());
        boolean passed = scenario.modelKey().equals(request.modelKey())
            && request.generation() == scenario.steps()
            && sameGrid(expected.cells(), submitted)
            && (!"langton".equals(scenario.modelKey()) || expected.ant().equals(submittedAnt));
        String message = passed ? "后端判分通过，演化结果与目标一致。" : "后端判分未通过，请检查模型、代数或格局。";

        TestAttemptEntity attempt = new TestAttemptEntity();
        attempt.setUsername(username);
        attempt.setTestId(testId);
        attempt.setModelKey(request.modelKey());
        attempt.setGeneration(request.generation());
        attempt.setPassed(passed);
        attempt.setMessage(message);
        testAttemptMapper.insert(attempt);
        return new TestSubmissionResponse(passed, message, "backend");
    }

    private Snapshot expectedSnapshot(Scenario scenario) {
        int[][] cells = template(scenario.modelKey(), scenario.template());
        Ant ant = new Ant(ROWS / 2, COLS / 2, 0);
        int generation = 0;
        for (int i = 0; i < scenario.steps(); i++) {
            switch (scenario.modelKey()) {
                case "life" -> cells = stepLife(cells);
                case "rule30" -> cells = stepRule(cells, generation, 30);
                case "rule110" -> cells = stepRule(cells, generation, 110);
                case "langton" -> {
                    LangtonResult result = stepLangton(cells, ant);
                    cells = result.cells();
                    ant = result.ant();
                }
                default -> cells = stepBrian(cells);
            }
            generation++;
        }
        return new Snapshot(cells, ant);
    }

    private int[][] template(String modelKey, String template) {
        int[][] grid = emptyGrid();
        int midRow = ROWS / 2;
        int midCol = COLS / 2;
        if ("life".equals(modelKey)) {
            if ("方块".equals(template)) {
                put(grid, midRow, midCol, new int[][] {{0, 0}, {0, 1}, {1, 0}, {1, 1}}, 1);
            } else if ("闪烁子".equals(template)) {
                put(grid, midRow, midCol, new int[][] {{0, -1}, {0, 0}, {0, 1}}, 1);
            }
        } else if ("rule30".equals(modelKey) || "rule110".equals(modelKey)) {
            if ("稀疏粒子".equals(template)) {
                for (int offset : new int[] {-12, -8, -7, -1, 0, 5, 11, 13}) {
                    grid[0][midCol + offset] = 1;
                }
            } else {
                grid[0][midCol] = 1;
            }
        }
        return grid;
    }

    private void put(int[][] grid, int midRow, int midCol, int[][] points, int value) {
        for (int[] point : points) {
            int row = midRow + point[0];
            int col = midCol + point[1];
            if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
                grid[row][col] = value;
            }
        }
    }

    private int[][] stepLife(int[][] grid) {
        int[][] next = emptyGrid();
        for (int row = 0; row < ROWS; row++) {
            for (int col = 0; col < COLS; col++) {
                int count = countNeighbors(grid, row, col);
                next[row][col] = grid[row][col] == 1 ? (count == 2 || count == 3 ? 1 : 0) : (count == 3 ? 1 : 0);
            }
        }
        return next;
    }

    private int[][] stepRule(int[][] grid, int generation, int rule) {
        int[][] next = copyGrid(grid);
        int sourceRowIndex = Math.min(generation, ROWS - 1);
        int[] source = grid[sourceRowIndex];
        int[] row = new int[COLS];
        for (int col = 0; col < COLS; col++) {
            int left = source[wrap(col - 1, COLS)] > 0 ? 1 : 0;
            int center = source[col] > 0 ? 1 : 0;
            int right = source[wrap(col + 1, COLS)] > 0 ? 1 : 0;
            int code = left * 4 + center * 2 + right;
            row[col] = (rule >> code) & 1;
        }
        if (generation + 1 < ROWS) {
            next[generation + 1] = row;
            return next;
        }
        int[][] shifted = emptyGrid();
        for (int i = 1; i < ROWS; i++) {
            shifted[i - 1] = Arrays.copyOf(grid[i], COLS);
        }
        shifted[ROWS - 1] = row;
        return shifted;
    }

    private LangtonResult stepLangton(int[][] grid, Ant ant) {
        int[][] next = copyGrid(grid);
        int value = next[ant.row()][ant.col()];
        int dir = value == 0 ? wrap(ant.dir() + 1, 4) : wrap(ant.dir() - 1, 4);
        next[ant.row()][ant.col()] = value == 0 ? 1 : 0;
        int[][] moves = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};
        int row = wrap(ant.row() + moves[dir][0], ROWS);
        int col = wrap(ant.col() + moves[dir][1], COLS);
        return new LangtonResult(next, new Ant(row, col, dir));
    }

    private int[][] stepBrian(int[][] grid) {
        int[][] next = emptyGrid();
        for (int row = 0; row < ROWS; row++) {
            for (int col = 0; col < COLS; col++) {
                if (grid[row][col] == 1) {
                    next[row][col] = 2;
                } else if (grid[row][col] == 2) {
                    next[row][col] = 0;
                } else {
                    next[row][col] = countNeighbors(grid, row, col) == 2 ? 1 : 0;
                }
            }
        }
        return next;
    }

    private int countNeighbors(int[][] grid, int row, int col) {
        int count = 0;
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) {
                    continue;
                }
                count += grid[wrap(row + dr, ROWS)][wrap(col + dc, COLS)] == 1 ? 1 : 0;
            }
        }
        return count;
    }

    private int[][] emptyGrid() {
        return new int[ROWS][COLS];
    }

    private int[][] copyGrid(int[][] source) {
        int[][] copy = new int[ROWS][COLS];
        for (int i = 0; i < ROWS; i++) {
            copy[i] = Arrays.copyOf(source[i], COLS);
        }
        return copy;
    }

    private int[][] toGrid(List<List<Integer>> cells) {
        int[][] grid = emptyGrid();
        for (int row = 0; row < Math.min(ROWS, cells.size()); row++) {
            List<Integer> sourceRow = cells.get(row);
            for (int col = 0; col < Math.min(COLS, sourceRow.size()); col++) {
                grid[row][col] = sourceRow.get(col) == null ? 0 : sourceRow.get(col);
            }
        }
        return grid;
    }

    private boolean sameGrid(int[][] a, int[][] b) {
        for (int row = 0; row < ROWS; row++) {
            if (!Arrays.equals(a[row], b[row])) {
                return false;
            }
        }
        return true;
    }

    private int wrap(int value, int max) {
        return Math.floorMod(value, max);
    }

    public record Scenario(String id, String title, String modelKey, String template, int steps, String target) {
    }

    private record Ant(int row, int col, int dir) {
    }

    private record Snapshot(int[][] cells, Ant ant) {
    }

    private record LangtonResult(int[][] cells, Ant ant) {
    }
}

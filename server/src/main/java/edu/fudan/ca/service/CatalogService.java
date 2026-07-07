package edu.fudan.ca.service;

import edu.fudan.ca.dto.LessonDto;
import edu.fudan.ca.dto.ModelDto;
import edu.fudan.ca.dto.TestScenarioDto;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CatalogService {
    public List<ModelDto> models() {
        return List.of(
            new ModelDto("life", "生命游戏", "二维二状态", "B3/S23 规则展示滑翔机、振荡子和稳定结构。", List.of("死亡", "存活"), List.of("滑翔机", "闪烁子", "方块", "轻型飞船", "脉冲星")),
            new ModelDto("rule30", "Rule 30", "一维规则号", "从单个种子产生类随机纹理。", List.of("0", "1"), List.of("单点种子", "随机序列", "双点种子")),
            new ModelDto("rule110", "Rule 110", "一维规则号", "可计算一维元胞自动机，包含移动粒子和碰撞结构。", List.of("0", "1"), List.of("单点种子", "随机序列", "稀疏粒子")),
            new ModelDto("langton", "兰顿蚂蚁", "二维智能体", "智能体翻转环境并根据颜色转向，形成稳定公路。", List.of("白格", "黑格"), List.of("中心蚂蚁", "随机黑格", "十字路口")),
            new ModelDto("brian", "Brian's Brain", "二维三状态", "死亡、激发、衰退三状态形成传播波前。", List.of("死亡", "激发", "衰退"), List.of("随机火花", "波源", "双波源"))
        );
    }

    public List<LessonDto> lessons() {
        return List.of(
            new LessonDto("life-neighbor", "邻居计数", "life", "观察八邻域存活数量。", "死亡格恰有 3 个存活邻居时诞生，存活格有 2 或 3 个邻居时保留。"),
            new LessonDto("rule30-code", "规则号编码", "rule30", "查看一维三元邻域到下一状态的映射。", "规则号是 8 位二进制表，Rule 30 的二进制为 00011110。"),
            new LessonDto("rule110-particle", "涌现粒子", "rule110", "观察局部三角结构和移动粒子。", "Rule 110 虽然规则简单，却具备复杂计算行为。"),
            new LessonDto("langton-feedback", "智能体反馈", "langton", "环境决定蚂蚁方向，蚂蚁又改变环境。", "局部反馈经过足够代数后形成稳定公路。"),
            new LessonDto("brian-wave", "多状态波前", "brian", "观察激发态、衰退态和死亡态轮转。", "三状态规则可表达传播、恢复和碰撞。")
        );
    }

    public List<TestScenarioDto> tests() {
        return TestEvaluationService.scenarios().stream()
            .map(scenario -> new TestScenarioDto(scenario.id(), scenario.title(), scenario.modelKey(), scenario.template(), scenario.steps(), scenario.target()))
            .toList();
    }
}

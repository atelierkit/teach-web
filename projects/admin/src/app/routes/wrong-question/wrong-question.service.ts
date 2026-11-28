import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** 选择题选项 */
export interface QuestionOption {
  /** 选项键 */
  key: string;
  /** 选项文本 */
  text: string;
}

/** 错题记录，注：字段与后端 `WrongQuestionView` 一一对应 */
export interface WrongQuestionRow {
  /** 题目ID */
  id: number;
  /** 所属学生ID */
  studentId: number;
  /** 来源图片ID（手动录入为 null） */
  imageId: number | null;
  /** 图内题号 */
  seq: number;
  /** 题型 */
  type: string;
  /** 题干 */
  stem: string;
  /** 题干 LaTeX */
  stemLatex: string;
  /** 选择题选项 */
  options: QuestionOption[] | null;
  /** 正确答案 */
  answer: string;
  /** 学生作答原文 */
  studentAnswer: string;
  /** 作答是否被划掉 */
  answerStruck: boolean;
  /** 题干是否完整 */
  complete: boolean;
  /** 判定 */
  verdict: string;
  /** 知识点编码 */
  nodeIds: string[];
  /** 错因标签 */
  causeTags: string[];
  /** 难度 1–5 */
  difficulty: number;
  /** 识别置信度 0–1 */
  confidence: number;
  /** 状态 */
  status: string;
  /** 掌握度 0–100 */
  mastery: number;
  /** 掌握度来源 */
  masterySource: string;
  /** 复习次数 */
  reviewCount: number;
  /** 最近复习时间（毫秒） */
  lastReviewAt: number;
  /** 创建时间（毫秒） */
  createdAt: number;
  /** 更新时间（毫秒） */
  updatedAt: number;
}

/** 学生档案，注：列表里只用来把 `studentId` 映射成姓名 */
export interface StudentRow {
  /** 学生ID */
  id: number;
  /** 姓名 */
  name: string;
  /** 年级 */
  grade: string;
}

/** 列表查询条件，注：全部可选，空值由 `buildWrongQuestionQuery` 剔除 */
export interface WrongQuestionQuery {
  /** 学生ID */
  studentId?: number;
  /** 状态 */
  status?: string;
  /** 判定 */
  verdict?: string;
  /** 题干关键字 */
  keyword?: string;
  /** 页码 */
  pi?: number;
  /** 每页条数 */
  ps?: number;
}

/** 服务端分页结果 */
export interface PageResult<T> {
  /** 当前页数据 */
  data: T[];
  /** 满足条件的总记录数 */
  total: number;
}

/**
 * 错题服务（管理端 / 家长端）
 *
 * 注：接口前缀是 `wrong-question`（单数，与后端控制器一致）；学生字典取 `student`（不分页）。
 * 越权由后端按 `scopeOf()` 过滤，前端不传学生范围也只看得到自己名下的学生。
 */
@Injectable({ providedIn: 'root' })
export class WrongQuestionService {
  private readonly http = inject(HttpClient);

  /**
   * 错题列表
   *
   * @param query 查询条件
   * @returns 分页结果
   */
  list(query: WrongQuestionQuery): Observable<PageResult<WrongQuestionRow>> {
    return this.http.get<PageResult<WrongQuestionRow>>('wrong-question', {
      // 注：只放有值的键 —— Angular 的 params 遇到 undefined 会抛错
      params: Object.fromEntries(
        Object.entries(query).filter(([, value]) => value !== undefined && value !== ''),
      ),
    });
  }

  /**
   * 错题详情
   *
   * @param id 题目ID
   * @returns 错题记录
   */
  show(id: number): Observable<WrongQuestionRow> {
    return this.http.get<WrongQuestionRow>(`wrong-question/${id}`);
  }

  /**
   * 学生档案清单（用于把 studentId 映射成姓名 / 渲染筛选下拉）
   *
   * @returns 学生清单
   */
  students(): Observable<StudentRow[]> {
    return this.http.get<StudentRow[]>('student');
  }
}

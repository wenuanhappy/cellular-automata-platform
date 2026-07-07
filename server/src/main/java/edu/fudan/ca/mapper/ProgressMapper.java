package edu.fudan.ca.mapper;

import edu.fudan.ca.model.ProgressEntity;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ProgressMapper {
    @Select("""
        SELECT id, username, lesson_id, completed, updated_at
        FROM lesson_progress
        WHERE username = #{username}
        ORDER BY lesson_id
        """)
    List<ProgressEntity> findByUsername(String username);

    @Select("""
        SELECT id, username, lesson_id, completed, updated_at
        FROM lesson_progress
        WHERE username = #{username} AND lesson_id = #{lessonId}
        """)
    ProgressEntity findOne(@Param("username") String username, @Param("lessonId") String lessonId);

    @Insert("""
        INSERT INTO lesson_progress(username, lesson_id, completed)
        VALUES(#{username}, #{lessonId}, #{completed})
        """)
    void insert(ProgressEntity entity);

    @Update("""
        UPDATE lesson_progress
        SET completed = #{completed}, updated_at = CURRENT_TIMESTAMP
        WHERE username = #{username} AND lesson_id = #{lessonId}
        """)
    void update(ProgressEntity entity);
}

package edu.fudan.ca.mapper;

import edu.fudan.ca.model.SavedPatternEntity;
import java.util.List;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface PatternMapper {
    @Insert("""
        INSERT INTO saved_patterns(username, title, model_key, rule_config, cells_json, generation)
        VALUES(#{username}, #{title}, #{modelKey}, #{ruleConfig}, #{cellsJson}, #{generation})
        """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void insert(SavedPatternEntity entity);

    @Select("""
        SELECT id, username, title, model_key, rule_config, cells_json, generation, created_at, updated_at
        FROM saved_patterns
        WHERE username = #{username}
        ORDER BY updated_at DESC, id DESC
        LIMIT #{limit}
        """)
    List<SavedPatternEntity> findByUsername(@Param("username") String username, @Param("limit") int limit);

    @Select("""
        SELECT id, username, title, model_key, rule_config, cells_json, generation, created_at, updated_at
        FROM saved_patterns
        WHERE id = #{id}
        """)
    SavedPatternEntity findById(Long id);

    @Update("""
        UPDATE saved_patterns
        SET title = #{title},
            model_key = #{modelKey},
            rule_config = #{ruleConfig},
            cells_json = #{cellsJson},
            generation = #{generation},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = #{id} AND username = #{username}
        """)
    int update(SavedPatternEntity entity);

    @Delete("DELETE FROM saved_patterns WHERE id = #{id} AND username = #{username}")
    int delete(@Param("id") Long id, @Param("username") String username);
}

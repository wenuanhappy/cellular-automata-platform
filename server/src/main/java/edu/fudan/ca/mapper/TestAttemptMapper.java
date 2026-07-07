package edu.fudan.ca.mapper;

import edu.fudan.ca.model.TestAttemptEntity;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TestAttemptMapper {
    @Insert("""
        INSERT INTO test_attempts(username, test_id, model_key, generation, passed, message)
        VALUES(#{username}, #{testId}, #{modelKey}, #{generation}, #{passed}, #{message})
        """)
    void insert(TestAttemptEntity entity);
}

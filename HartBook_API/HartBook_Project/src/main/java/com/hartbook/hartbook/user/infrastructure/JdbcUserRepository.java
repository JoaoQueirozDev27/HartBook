package com.hartbook.hartbook.user.infrastructure;
import com.hartbook.hartbook.user.domain.*; import com.hartbook.hartbook.shared.exception.ResourceNotFoundException;
import org.springframework.dao.EmptyResultDataAccessException; import org.springframework.jdbc.core.*; import org.springframework.stereotype.Repository;
@Repository public class JdbcUserRepository implements UserRepository {
 private final JdbcTemplate jdbc; private final RowMapper<User> mapper=(r,n)->new User(r.getLong("id"),r.getString("name"),r.getString("email"),r.getString("password_hash"));
 public JdbcUserRepository(JdbcTemplate jdbc){this.jdbc=jdbc;}
 public User save(User u){ Long id=jdbc.queryForObject("INSERT INTO users(name,email,password_hash) VALUES(?,?,?) RETURNING id",Long.class,u.name(),u.email(),u.passwordHash()); return new User(id,u.name(),u.email(),u.passwordHash()); }
 public User findById(long id){try{return jdbc.queryForObject("SELECT * FROM users WHERE id=?",mapper,id);}catch(EmptyResultDataAccessException e){throw new ResourceNotFoundException("User not found");}}
 public User findByEmail(String email){try{return jdbc.queryForObject("SELECT * FROM users WHERE email=?",mapper,email);}catch(EmptyResultDataAccessException e){throw new ResourceNotFoundException("User not found");}}
}

package com.simpletech.api.repository;

import com.simpletech.api.model.Conteudo;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ConteudoRepository extends JpaRepository<Conteudo, Long> {
    boolean existsByTitulo(String titulo);

    @Query("select c from Conteudo c where lower(c.titulo) like :busca or lower(c.resumo) like :busca order by c.titulo")
    List<Conteudo> buscar(@Param("busca") String busca);

    @Query("select c from Conteudo c where c.categoria.id = :cat and (lower(c.titulo) like :busca or lower(c.resumo) like :busca) order by c.titulo")
    List<Conteudo> buscarPorCategoria(@Param("cat") Long cat, @Param("busca") String busca);
}
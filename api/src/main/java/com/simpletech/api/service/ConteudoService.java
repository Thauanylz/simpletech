package com.simpletech.api.service;

import com.simpletech.api.dto.Dtos.CategoriaDto;
import com.simpletech.api.dto.Dtos.ConteudoDetalheDto;
import com.simpletech.api.dto.Dtos.ConteudoDto;
import com.simpletech.api.exception.ApiException;
import com.simpletech.api.model.Conteudo;
import com.simpletech.api.model.Usuario;
import com.simpletech.api.repository.CategoriaRepository;
import com.simpletech.api.repository.ConteudoRepository;
import com.simpletech.api.repository.UsuarioRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ConteudoService {

    private final CategoriaRepository categorias;
    private final ConteudoRepository conteudos;
    private final UsuarioRepository usuarios;

    public ConteudoService(CategoriaRepository categorias, ConteudoRepository conteudos, UsuarioRepository usuarios) {
        this.categorias = categorias;
        this.conteudos = conteudos;
        this.usuarios = usuarios;
    }

    public List<CategoriaDto> listarCategorias() {
        return categorias.findAll(Sort.by("nome")).stream()
            .map(c -> new CategoriaDto(c.getId(), c.getNome())).toList();
    }

    public List<ConteudoDto> listar(Long categoriaId, String busca) {
        String limpo = busca == null ? "" : busca.trim().toLowerCase().replace("%", "").replace("_", "");
        String termo = "%" + limpo + "%";
        List<Conteudo> lista = categoriaId == null
            ? conteudos.buscar(termo)
            : conteudos.buscarPorCategoria(categoriaId, termo);
        return lista.stream().map(this::resumo).toList();
    }

    public ConteudoDetalheDto detalhe(Long id) {
        Conteudo c = obter(id);
        return new ConteudoDetalheDto(c.getId(), c.getTitulo(), c.getResumo(),
            c.getCategoria().getNome(), List.copyOf(c.getPassos()));
    }

    public List<ConteudoDto> favoritos(Long usuarioId) {
        return usuario(usuarioId).getFavoritos().stream()
            .sorted(Comparator.comparing(Conteudo::getTitulo))
            .map(this::resumo).toList();
    }

    @Transactional
    public void favoritar(Long usuarioId, Long conteudoId) {
        usuario(usuarioId).getFavoritos().add(obter(conteudoId));
    }

    @Transactional
    public void desfavoritar(Long usuarioId, Long conteudoId) {
        usuario(usuarioId).getFavoritos().removeIf(c -> c.getId().equals(conteudoId));
    }

    private Conteudo obter(Long id) {
        return conteudos.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Conteúdo não encontrado."));
    }

    private Usuario usuario(Long id) {
        return usuarios.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida. Entre novamente."));
    }

    private ConteudoDto resumo(Conteudo c) {
        return new ConteudoDto(c.getId(), c.getTitulo(), c.getResumo(), c.getCategoria().getNome());
    }
}
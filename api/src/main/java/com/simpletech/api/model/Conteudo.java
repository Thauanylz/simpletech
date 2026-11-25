package com.simpletech.api.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "conteudos")
public class Conteudo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String titulo;

    @Column(nullable = false, length = 500)
    private String resumo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @ElementCollection
    @CollectionTable(name = "conteudo_passos", joinColumns = @JoinColumn(name = "conteudo_id"))
    @OrderColumn(name = "ordem")
    @Column(name = "passo", length = 500)
    private List<String> passos = new ArrayList<>();

    public Long getId() { return id; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public String getResumo() { return resumo; }
    public void setResumo(String resumo) { this.resumo = resumo; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public List<String> getPassos() { return passos; }
    public void setPassos(List<String> passos) { this.passos = new ArrayList<>(passos); }

    @Override
    public boolean equals(Object o) {
        return o instanceof Conteudo c && id != null && id.equals(c.id);
    }

    @Override
    public int hashCode() {
        return Conteudo.class.hashCode();
    }
}
# Sistema de Gerenciamento de Imagens de Exercícios

## 📁 Estrutura

```
assets/images/
├── exercises/              # 🆕 Nova estrutura - 873 exercícios
│   ├── Barbell_Bench_Press_-_Medium_Grip/
│   │   ├── 0.jpg          # Ângulo 1
│   │   └── 1.jpg          # Ângulo 2
│   ├── Dumbbell_Curl/
│   │   ├── 0.jpg
│   │   └── 1.jpg
│   └── ...
└── exerciseImages/        # 📦 Legacy - mantido como fallback
    ├── chest/
    ├── back/
    └── ...
```

## 🎯 Como Funciona

### 1. **Sistema de Carregamento Dinâmico**

O novo sistema (`exerciseImageMapping.ts`) carrega imagens dinamicamente:

```typescript
import { getExerciseImage } from '@/constants/exerciseImageMapping';

// Carregar imagem de um exercício (ângulo 0)
const image = getExerciseImage('supino_reto', 0);

// Ou ângulo alternativo
const image2 = getExerciseImage('supino_reto', 1);
```

### 2. **Fallback Automático**

Se a imagem não for encontrada na nova estrutura, o sistema automaticamente busca nas imagens antigas:

```typescript
// A função getExerciseImageSource já faz isso automaticamente
const image = getExerciseImageSource('supino_reto');
// ✅ Tenta nova estrutura primeiro
// ✅ Fallback para imagens antigas se necessário
```

### 3. **Mapeamento Inteligente**

O sistema usa fuzzy matching para encontrar correspondências:

```
Nome da pasta: "Barbell_Bench_Press_-_Medium_Grip"
         ↓ (normalização)
    "barbellbenchpressmediumgrip"
         ↓ (matching)
Exercise ID: "supino_reto"
```

## 🛠️ Scripts Disponíveis

### 1. Gerar Lista de Pastas

```bash
node scripts/generate-exercise-mapping.js
```

- Escaneia todas as pastas de exercícios
- Gera `exerciseImageMapping.generated.ts`
- Lista todos os 873 exercícios disponíveis

### 2. Mapeamento Inteligente

```bash
node scripts/map-exercises-interactive.js
```

- Usa algoritmo de similaridade (Levenshtein)
- Gera sugestões automáticas de mapeamento
- Salva relatório completo em JSON

**Resultado atual:**

- ✅ **42 mapeamentos automáticos** (alta confiança >80%)
- ⚠️ **140 precisam revisão** (média confiança 50-80%)
- ❌ **691 não mapeados** (baixa confiança <50%)

## 📝 Como Adicionar Novos Mapeamentos

### Método 1: Manual (Recomendado para começar)

Edite `src/constants/exerciseImageMapping.ts`:

```typescript
const FOLDER_TO_EXERCISE_ID_MAP: Record<string, string> = {
  // Adicione novos mapeamentos aqui
  barbellbenchpressmediumgrip: 'supino_reto',
  dumbbellbicepscurl: 'rosca_direta_halteres',

  // O sistema também aceita variações:
  barbellcurl: 'rosca_direta',
  ezbarcurl: 'rosca_direta', // Múltiplos nomes podem mapear para mesmo ID
};
```

### Método 2: Usando o Relatório Gerado

1. Abra `exercise-mapping-report.json`
2. Revise a seção `needsReview`
3. Copie os mapeamentos corretos para `exerciseImageMapping.ts`

Exemplo do relatório:

```json
{
  "needsReview": [
    {
      "folder": "Arnold_Dumbbell_Press",
      "bestMatch": "desenvolvimento_arnold", // ✅ Este está correto!
      "score": 0.85,
      "alternatives": ["decline_dumbbell_press"]
    }
  ]
}
```

## 🎨 Uso nos Componentes

### Componente de Card de Exercício

```typescript
import { getExerciseImageSource } from '@/constants/exercises';

function ExerciseCard({ exerciseId }: { exerciseId: string }) {
  const imageSource = getExerciseImageSource(exerciseId);

  return (
    <Image
      source={imageSource || require('@/assets/images/placeholder.png')}
      style={styles.image}
    />
  );
}
```

### Múltiplos Ângulos (Novo!)

```typescript
import { getExerciseImages } from '@/constants/exerciseImageMapping';

function ExerciseGallery({ exerciseId }: { exerciseId: string }) {
  const images = getExerciseImages(exerciseId);

  return (
    <ScrollView horizontal>
      {images.map((img, idx) => (
        <Image key={idx} source={img} style={styles.image} />
      ))}
    </ScrollView>
  );
}
```

## 🔄 Migração Gradual

### Fase 1: Setup (✅ COMPLETO)

- [x] Criar novo sistema de carregamento dinâmico
- [x] Manter fallback para imagens antigas
- [x] Criar scripts de mapeamento

### Fase 2: Mapeamento Básico (🚧 EM PROGRESSO)

- [ ] Mapear os 42 exercícios de alta confiança
- [ ] Revisar e mapear exercícios principais (~50 mais usados)
- [ ] Testar em produção

### Fase 3: Mapeamento Completo

- [ ] Mapear os 140 exercícios de média confiança
- [ ] Criar novos IDs para exercícios únicos
- [ ] Documentar exercícios não mapeados

### Fase 4: Cleanup

- [ ] Remover imagens antigas duplicadas
- [ ] Otimizar tamanho das imagens
- [ ] Adicionar lazy loading

## 📊 Estatísticas

### Cobertura Atual

- **Total de imagens disponíveis:** 873 exercícios × 2 ângulos = 1,746 imagens
- **IDs de exercícios no app:** 144
- **Mapeados automaticamente:** 42 (29% dos IDs)
- **Taxa de cobertura:** ~4.8% das pastas

### Próximos Passos Recomendados

1. **Prioridade Alta** - Mapear exercícios mais usados:

   ```typescript
   const MOST_USED = [
     'supino_reto',
     'agachamento_livre',
     'levantamento_terra',
     'rosca_direta',
     // ... adicionar top 50
   ];
   ```

2. **Prioridade Média** - Revisar sugestões de média confiança
3. **Prioridade Baixa** - Criar IDs para novos exercícios

## 🐛 Troubleshooting

### Imagem não aparece

1. Verifique se o exerciseId está correto
2. Rode o script de mapeamento: `node scripts/map-exercises-interactive.js`
3. Verifique se há correspondência no relatório JSON
4. Adicione mapeamento manual se necessário

### Performance lenta

- Use `preloadExerciseImages()` no início do app
- Considere lazy loading para galleries
- Optimize imagens (comprimir JPGs)

### Nome de pasta não encontrado

```bash
# Liste todas as pastas disponíveis
ls assets/images/exercises/ | grep -i "nome_do_exercicio"
```

## 💡 Dicas

1. **Use normalização consistente**: O sistema remove espaços, underscores e hífens automaticamente
2. **Múltiplos nomes**: Você pode mapear várias pastas para o mesmo exercício
3. **Ângulos**: Use 0 para pose inicial, 1 para pose final/alternativa
4. **Fallback sempre funciona**: Não quebre o app - imagens antigas sempre estarão disponíveis

## 📚 Referências

- `src/constants/exerciseImageMapping.ts` - Sistema principal
- `src/constants/exercises.ts` - Função de busca integrada
- `scripts/generate-exercise-mapping.js` - Gerar lista de pastas
- `scripts/map-exercises-interactive.js` - Sugestões inteligentes
- `exercise-mapping-report.json` - Relatório completo
- `exercise-mapping-snippet.ts` - Código gerado para copiar

---

**Última atualização:** Janeiro 2026  
**Status:** 🚧 Em desenvolvimento ativo

# Detecção de Fraudes em Transações de Cartão de Crédito

Projeto completo de Machine Learning para detecção de fraudes em transações reais de cartão de crédito, cobrindo da exploração de dados à explicabilidade das decisões com SHAP.

Notebook principal (com todas as saídas, tabelas e gráficos salvos): [`deteccao_fraudes_cartao_credito.ipynb`](./deteccao_fraudes_cartao_credito.ipynb)

---

## 1. O Problema e por que o Desbalanceamento Muda a Avaliação

A base de dados utilizada ([Credit Card Fraud Detection](https://storage.googleapis.com/download.tensorflow.org/data/creditcard.csv)) reúne 284.807 transações reais realizadas ao longo de ~48 horas, com:
- `Time`: segundos decorridos desde a primeira transação;
- `Amount`: valor monetário da transação;
- `V1` a `V28`: features geradas por PCA para proteção de privacidade;
- `Class`: feature alvo (`0` = normal, `1` = fraude).

O ponto central do problema é o desbalanceamento extremo:
- 284.315 transações normais (99,8273%)
- 492 fraudes (0,1727%)

Nesse cenário, a acurácia engana. Como demonstrado no notebook com um `DummyClassifier` que responde "não é fraude" para 100% dos casos, é possível obter 99,83% de acurácia detectando 0% das fraudes. Por isso, a avaliação sai da acurácia e foca nas métricas da classe de fraude (`Class = 1`):
- Recall (Sensibilidade): proporção de fraudes reais que o modelo conseguiu identificar (reduz prejuízo direto);
- Precisão (Precision): proporção de alertas de fraude que eram realmente fraude (evita bloquear cartões legítimos em excesso);
- F1-Score: equilíbrio harmônico entre Precisão e Recall;
- PR-AUC (Área sob a Curva Precisão-Recall): muito mais discriminativa que a ROC-AUC em bases extremamente desbalanceadas.

---

## 2. Preparação dos Dados e Engenharia de Features

- Carregamento direto via URL oficial: o dataset não é versionado no repositório (tem ~150 MB, acima do limite de 100 MB do GitHub) e é lido diretamente de `https://storage.googleapis.com/download.tensorflow.org/data/creditcard.csv` (com fallback automático caso exista um `creditcard.csv` local).
- Transformação logarítmica do valor: criação de `Amount_log = np.log1p(Amount)` para reduzir a forte assimetria à direita dos valores monetários sem perder transações de valor zero.
- Engenharia de features temporais:
  - `Hour_sin` e `Hour_cos`: codificação cíclica da hora do dia (`(Time / 3600) % 24`), capturando o aumento relativo de fraudes na madrugada sem descontinuidade entre 23h e 0h;
  - `Time_diff`: intervalo em segundos em relação à transação anterior, capturando sequências rápidas de transações.
- Split estratificado (`stratify=y`): divisão 80% treino (227.845 amostras, 394 fraudes) / 20% teste (56.962 amostras, 98 fraudes), mantendo exatamente 0,17% de fraudes em ambos os conjuntos.
- Padronização sem data leakage: o `StandardScaler` foi encapsulado dentro de `Pipeline` (e `imblearn.pipeline.Pipeline` nos testes de reamostragem), sendo ajustado exclusivamente sobre os dados de treino.

---

## 3. Comparação entre os Modelos (Conjunto de Teste — Classe Fraude)

| Modelo | Acurácia | Precisão (Fraude) | Recall (Fraude) | F1-Score (Fraude) | ROC-AUC | PR-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Dummy (Sempre Normal) | 0,9983 | 0,0000 | 0,0000 | 0,0000 | 0,5000 | 0,0017 |
| Regressão Logística (Baseline) | 0,9992 | 0,8148 | 0,6735 | 0,7374 | 0,9605 | 0,7449 |
| Regressão Logística (`balanced`) | 0,9730 | 0,0550 | 0,9082 | 0,1037 | 0,9722 | 0,7111 |
| Reg. Logística + Undersampling | 0,9580 | 0,0363 | 0,9184 | 0,0699 | 0,9783 | 0,5945 |
| Reg. Logística + SMOTE | 0,9717 | 0,0525 | 0,9082 | 0,0993 | 0,9728 | 0,7171 |
| Random Forest (`balanced`) | 0,9991 | 0,7105 | 0,8265 | 0,7642 | 0,9747 | 0,8342 |
| XGBoost (`scale_pos_weight`) | 0,9995 | 0,8632 | 0,8367 | 0,8497 | 0,9783 | 0,8637 |

### Principais conclusões da comparação
- Undersampling vs SMOTE: na Regressão Logística, ambos elevaram o Recall para >90% (Undersampling chegou a 91,84% contra 90,82% do SMOTE), porém com queda acentuada na precisão (muitos falsos alarmes). O SMOTE preservou uma PR-AUC superior (0,7171 vs 0,5945).
- Árvores vs Modelos Lineares: Random Forest e XGBoost capturam muito melhor padrões não lineares das features PCA, entregando alto Recall sem sacrificar a Precisão. O XGBoost liderou em F1-Score (0,8497) e PR-AUC (0,8637).

---

## 4. Limiar de Decisão Escolhido e Explicabilidade com SHAP

### 4.1 GridSearchCV e Ajuste do Limiar (`0,5` → `0,3`)

Foi realizado um `GridSearchCV` com `StratifiedKFold` no `Pipeline(StandardScaler + XGBClassifier)` avaliando `recall`, `f1` e `pr_auc`, e comparando o ajuste do limiar de `0,5` para `0,3` tanto no XGBoost quanto no Random Forest:

| Modelo | Limiar | Fraudes Detectadas (TP) | Fraudes Perdidas (FN) | Falsos Alarmes (FP) | Precisão | Recall | F1-Score |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| XGBoost (Best PR-AUC) | 0,5 | 81 | 17 | 10 | 0,8901 | 0,8265 | 0,8571 |
| XGBoost (Best PR-AUC) | 0,3 | 82 | 16 | 11 | 0,8817 | 0,8367 | 0,8586 |
| XGBoost (Best Recall CV) | 0,5 | 88 | 10 | 595 | 0,1288 | 0,8980 | 0,2254 |
| XGBoost (Best Recall CV) | 0,3 | 91 | 7 | 1.476 | 0,0581 | 0,9286 | 0,1093 |
| Random Forest (Pipeline) | 0,5 | 81 | 17 | 33 | 0,7105 | 0,8265 | 0,7642 |
| Random Forest (Pipeline) | 0,3 | 85 | 13 | 71 | 0,5449 | 0,8673 | 0,6693 |

Decisão final: adotamos o XGBoost otimizado (Best PR-AUC) com limiar `0,3`. Reduzir o limiar de `0,5` para `0,3` elevou o Recall (82 de 98 fraudes capturadas) e o F1-Score (0,8586) ao custo de apenas 1 falso alarme adicional (11 FP em 56.864 transações legítimas), enquanto o modelo otimizado puramente por recall sem controle de precisão disparou para 1.476 falsos alarmes.

### 4.2 O que o SHAP mostrou

Aplicamos `shap.TreeExplainer` sobre o XGBoost final (todas as 98 fraudes do teste + 2.000 transações normais):
- Visão Global (Beeswarm e Barras `|SHAP|`): as features que mais impulsionam a detecção de fraude são `V14`, `V4`, `V12`, `V10`, `V17` e `Amount_log`. Valores fortemente negativos em `V14`, `V12` e `V10` e valores altos em `V4` empurram decisivamente a probabilidade para a classe fraude.
- Visão Local (Waterfall):
  - Em uma fraude real detectada (VP, probabilidade ≈ 1,00), o gráfico mostra a contribuição somada de cada feature a partir do valor base, permitindo auditar exatamente por que o alerta foi disparado.
  - Em uma transação normal (VN, probabilidade ≈ 0,000008), o mesmo gráfico evidencia os sinais que mantêm o risco próximo de zero.

---

## 5. Como Executar

### No Google Colab
1. Faça upload ou abra [`deteccao_fraudes_cartao_credito.ipynb`](./deteccao_fraudes_cartao_credito.ipynb) no Google Colab.
2. Execute todas as células (`Ambiente de execução > Executar tudo`). O dataset será baixado automaticamente pelo link oficial.

### Localmente
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
jupyter notebook deteccao_fraudes_cartao_credito.ipynb
```

---

## Estrutura do Repositório

- [`deteccao_fraudes_cartao_credito.ipynb`](./deteccao_fraudes_cartao_credito.ipynb): notebook completo com código, análises e todas as saídas/gráficos salvos.
- [`requirements.txt`](./requirements.txt): dependências Python do projeto.
- [`.gitignore`](./.gitignore): garante que o arquivo `creditcard.csv` (>100 MB) e ambientes virtuais não sejam enviados ao GitHub.
- [`README.md`](./README.md): documentação completa do problema, resultados e decisões.

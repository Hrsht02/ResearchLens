from app.evaluation.metrics import retrieval_summary, judge_agreement


def test_recall_and_mrr():
    result = retrieval_summary({"a", "b"}, ["x", "b", "a"], ks=(1, 2, 3))
    assert result["recall@1"] == 0
    assert result["recall@2"] == 0.5
    assert result["mrr"] == 0.5


def test_judge_agreement_perfect():
    result = judge_agreement([1, 0, 1, 1], [1, 0, 1, 1])
    assert result["cohens_kappa"] == 1.0

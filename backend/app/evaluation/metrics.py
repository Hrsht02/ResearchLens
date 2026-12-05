from sklearn.metrics import cohen_kappa_score


def retrieval_summary(relevant: set[str], ranked_ids: list[str], ks=(5, 10, 20)) -> dict:
    relevant = set(relevant)
    if not relevant:
        return {f"recall@{k}": 0.0 for k in ks} | {"mrr": 0.0}
    output = {}
    for k in ks:
        output[f"recall@{k}"] = len(relevant.intersection(ranked_ids[:k])) / len(relevant)
    reciprocal_rank = next((1.0 / rank for rank, doc_id in enumerate(ranked_ids, 1)
                            if doc_id in relevant), 0.0)
    output["mrr"] = reciprocal_rank
    return output


def judge_agreement(human_labels: list[int], judge_labels: list[int]) -> dict:
    if len(human_labels) != len(judge_labels) or not human_labels:
        raise ValueError("Human and judge labels must be non-empty and have equal lengths.")
    return {"cohens_kappa": float(cohen_kappa_score(human_labels, judge_labels)),
            "n": len(human_labels)}

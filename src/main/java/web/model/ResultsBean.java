package web.model;

import jakarta.enterprise.context.SessionScoped;
import jakarta.inject.Named;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Named("resultsBean")
@SessionScoped
public class ResultsBean implements Serializable {

    private final List<HitResult> results = new ArrayList<>();

    public void addResult(HitResult result) {
        results.add(result);
    }

    public void clear() {
        results.clear();
    }

    public List<HitResult> getResults() {
        return Collections.unmodifiableList(results);
    }

    public HitResult getLast() {
        if (results.isEmpty()) return null;
        return results.get(results.size() - 1);
    }
}
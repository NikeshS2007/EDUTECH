package repository;

import model.TopicModel;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 Data Access Object (DAO) Persistence Layer.
 *  Handles reading and writing subject profiles and user accounts to CSV files ( */
public class TopicRepository {

    public void save(String filename, List<TopicModel> topics) throws IOException {
        File file = new File(filename);
        File parent = file.getParentFile();
        if (parent != null && !parent.exists()) {
            parent.mkdirs();
        }

        try (BufferedWriter writer = new BufferedWriter(new FileWriter(file))) {
            writer.write("SerialNumber,SubjectName,ExamDate,InitialMastery,FavorabilityIndex,TestScores");
            writer.newLine();
            for (TopicModel t : topics) {
                StringBuilder scores = new StringBuilder();
                List<Double> testScores = t.getTestScores();
                for (int i = 0; i < testScores.size(); i++) {
                    scores.append(testScores.get(i));
                    if (i < testScores.size() - 1) {
                        scores.append(";");
                    }
                }
                writer.write(t.getSerialNumber() + "," +
                        escapeCsv(t.getSubjectName()) + "," +
                        t.getExamDate() + "," +
                        t.getInitialMastery() + "," +
                        t.getFavorabilityIndex() + "," +
                        scores);
                writer.newLine();
            }
        }
    }

    public List<TopicModel> load(String filename) throws IOException {
        List<TopicModel> topics = new ArrayList<>();
        File file = new File(filename);
        if (!file.exists()) {
            return topics;
        }

        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line = reader.readLine(); // skip header
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }
                String[] parts = line.split(",", -1);
                if (parts.length < 5) {
                    continue;
                }
                int serial = Integer.parseInt(parts[0].trim());
                String name = unescapeCsv(parts[1].trim());
                LocalDate date = LocalDate.parse(parts[2].trim());
                double mastery = Double.parseDouble(parts[3].trim());
                int favorability = Integer.parseInt(parts[4].trim());

                TopicModel topic = new TopicModel(serial, name, date, mastery, favorability);
                if (parts.length > 5 && !parts[5].trim().isEmpty()) {
                    for (String s : parts[5].split(";")) {
                        if (!s.trim().isEmpty()) {
                            topic.addTestScore(Double.parseDouble(s.trim()));
                        }
                    }
                }
                topics.add(topic);
            }
        }
        return topics;
    }

    private String escapeCsv(String str) {
        return str.replace(",", ";");
    }

    private String unescapeCsv(String str) {
        return str;
    }
}

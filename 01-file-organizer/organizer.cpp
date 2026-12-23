#include <algorithm>
#include <cctype>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

namespace fs = std::filesystem;

std::string category(const fs::path& file) {
    std::string ext = file.extension().string();
    std::transform(ext.begin(), ext.end(), ext.begin(),
                   [](unsigned char ch) { return char(std::tolower(ch)); });
    if (ext == ".png" || ext == ".jpg" || ext == ".jpeg" ||
        ext == ".webp" || ext == ".bmp" || ext == ".gif")
        return "images";
    if (ext == ".pdf" || ext == ".doc" || ext == ".docx" ||
        ext == ".txt" || ext == ".pptx" || ext == ".xlsx" || ext == ".md")
        return "documents";
    if (ext == ".cpp" || ext == ".c" || ext == ".h" || ext == ".hpp" ||
        ext == ".py" || ext == ".cs" || ext == ".java" || ext == ".kt" || ext == ".js" || ext == ".ts")
        return "code";
    if (ext == ".zip" || ext == ".rar" || ext == ".7z" || ext == ".tar" || ext == ".gz")
        return "archives";
    return "other";
}

bool equal_contents(const fs::path& left, const fs::path& right) {
    std::error_code err;
    const auto left_size = fs::file_size(left, err);
    if (err) return false;
    const auto right_size = fs::file_size(right, err);
    if (err || left_size != right_size) return false;

    std::ifstream a(left, std::ios::binary), b(right, std::ios::binary);
    if (!a || !b) return false;
    char x[8192], y[8192];
    do {
        a.read(x, sizeof x);
        b.read(y, sizeof y);
        if (a.gcount() != b.gcount() ||
            !std::equal(x, x + a.gcount(), y))
            return false;
    } while (a && b);
    return a.eof() && b.eof() && !a.bad() && !b.bad();
}

// Внутренние имена путей не должны выходить из выбранного каталога.
// Даже если символическая ссылка уже существует, мы не записываем через нее.
enum class Result { copied, skipped, failed };

Result organize_one(const fs::path& source, const fs::path& destination_root) {
    const auto folder = destination_root / category(source);
    std::error_code err;
    fs::create_directories(folder, err);
    if (err || fs::is_symlink(fs::symlink_status(folder, err)) || err ||
        !fs::is_directory(folder, err) || err) {
        std::cerr << "ERROR " << source.filename().u8string() << ": category directory unavailable\n";
        return Result::failed;
    }
    for (unsigned suffix = 0; suffix < 100000; ++suffix) {
        auto filename = source.filename();
        if (suffix != 0) {
            filename = source.stem();
            filename += " (" + std::to_string(suffix) + ")";
            filename += source.extension();
        }
        const auto target = folder / filename;
        const auto status = fs::symlink_status(target, err);
        if (err && err != std::errc::no_such_file_or_directory) {
            std::cerr << "ERROR " << target.u8string() << ": " << err.message() << '\n';
            return Result::failed;
        }
        if (fs::exists(status)) {
            if (fs::is_regular_file(status) && equal_contents(source, target)) {
                std::cout << "SKIP " << source.filename().u8string() << " (same contents)\n";
                return Result::skipped;
            }
            continue;
        }
        // copy_file с none не перезаписывает существующие файлы.
        err.clear();
        if (fs::copy_file(source, target, fs::copy_options::none, err)) {
            std::cout << "COPY " << source.filename().u8string() << " -> "
                      << (folder.filename() / filename).u8string() << '\n';
            return Result::copied;
        }
        if (err == std::errc::file_exists) continue;
        std::cerr << "ERROR " << source.filename().u8string() << ": "
                  << err.message() << " (original retained)\n";
        return Result::failed;
    }
    std::cerr << "ERROR " << source.filename().u8string() << ": too many name conflicts\n";
    return Result::failed;
}

int run(const fs::path& input, const fs::path& output) {
    std::error_code err;
    auto source = fs::canonical(input, err);
    if (err || !fs::is_directory(source, err) || err) {
        std::cerr << "ERROR: source directory not found\n";
        return 2;
    }
    // Snapshot входных файлов до создания каталога результата.
    std::vector<fs::path> files;
    fs::directory_iterator iter(source, err), end;
    if (err) { std::cerr << "ERROR: " << err.message() << '\n'; return 2; }
    for (; iter != end; iter.increment(err)) {
        if (err) break;
        auto status = iter->symlink_status(err);
        if (err) break;
        if (fs::is_regular_file(status)) files.push_back(iter->path());
    }
    if (err) { std::cerr << "ERROR: " << err.message() << '\n'; return 2; }
    auto dest = fs::weakly_canonical(output, err);
    if (err || dest == source) {
        std::cerr << "ERROR: choose a different output directory\n";
        return 2;
    }
    if (fs::exists(output, err) && fs::is_symlink(fs::symlink_status(output, err))) {
        std::cerr << "ERROR: destination must not be a symbolic link\n";
        return 2;
    }
    fs::create_directories(dest, err);
    if (err || !fs::is_directory(dest, err) || err) {
        std::cerr << "ERROR: cannot create output directory\n";
        return 2;
    }
    std::sort(files.begin(), files.end());
    unsigned copied = 0, skipped = 0, errors = 0;
    for (const auto& file : files) {
        switch (organize_one(file, dest)) {
            case Result::copied: ++copied; break;
            case Result::skipped: ++skipped; break;
            case Result::failed: ++errors; break;
        }
    }
    std::cout << "Copied: " << copied << ", skipped: " << skipped
              << ", errors: " << errors << '\n';
    return errors == 0 ? 0 : 1;
}

#ifdef _WIN32
#include <windows.h>
int wmain(int argc, wchar_t* argv[]) {
    SetConsoleOutputCP(CP_UTF8);
    if (argc != 3) {
        std::cerr << "Usage: organizer.exe SOURCE DESTINATION\n";
        return 2;
    }
    return run(fs::path(argv[1]), fs::path(argv[2]));
}
#else
int main(int argc, char* argv[]) {
    if (argc != 3) {
        std::cerr << "Usage: organizer SOURCE DESTINATION\n";
        return 2;
    }
    return run(fs::path(argv[1]), fs::path(argv[2]));
}
#endif

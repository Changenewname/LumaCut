using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
using System.Reflection;
[assembly: AssemblyTitle("LumaCut")]
[assembly: AssemblyProduct("LumaCut")]
[assembly: AssemblyVersion("0.1.0.0")]

internal static class Launcher
{
    [STAThread]
    private static int Main(string[] args)
    {
        // Resolve everything relative to the launcher, even when started from a shortcut.
        string app = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app");
        bool test = args.Length == 1 && args[0] == "--test";
        try
        {
            foreach (var file in new[] { "studio.cjs", @"bin\node.exe", @"bin\ffprobe.exe", @"bin\ffmpeg.exe", @"ui\app.js" })
            {
                if (!File.Exists(Path.Combine(app, file))) throw new FileNotFoundException("Missing file: app\\" + file);
            }
            var start = new ProcessStartInfo(Path.Combine(app, @"bin\node.exe"), "studio.cjs" + (test ? " --test" : ""))
            {
                WorkingDirectory = app,
                CreateNoWindow = true,
                UseShellExecute = false,
                RedirectStandardError = true,
                RedirectStandardOutput = test
            };
            // The test harness reads the temporary loopback URL from stdout. A normal
            // launch opens an app window directly and never displays a terminal.
            using (var service = Process.Start(start))
            {
                if (test) Console.WriteLine(service.StandardOutput.ReadLine());
                string errors = service.StandardError.ReadToEnd();
                service.WaitForExit();
                if (service.ExitCode != 0) throw new Exception(errors);
            }
            return 0;
        }
        catch (Exception error)
        {
            if (test) Console.Error.WriteLine(error.Message);
            else MessageBox.Show(error.Message, "LumaCut", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}

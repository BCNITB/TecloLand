// Lanzador de TecloLand para Windows: sirve app\ solo en localhost y abre el navegador.
// Se compila con el csc de .NET Framework 4 (C# 5): sin dependencias. Ver scripts/dist.mjs.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("TecloLand")]
[assembly: AssemblyProduct("TecloLand")]

static class Launcher
{
    // Puerto fijo: los perfiles se guardan por origen; si cambiara, no se verían.
    const int Port = 47213;
    static readonly string Url = "http://localhost:" + Port + "/";
    static string root;
    static HttpListener listener;

    static readonly Dictionary<string, string> Types = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" },
        { ".mjs", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" }, { ".webmanifest", "application/manifest+json" },
        { ".txt", "text/plain; charset=utf-8" }, { ".svg", "image/svg+xml" }, { ".png", "image/png" },
        { ".ico", "image/x-icon" }, { ".woff2", "font/woff2" }, { ".woff", "font/woff" },
        { ".mp3", "audio/mpeg" }, { ".m4a", "audio/mp4" }, { ".ogg", "audio/ogg" }, { ".wasm", "application/wasm" }
    };

    [STAThread]
    static void Main(string[] args)
    {
        bool browser = Array.IndexOf(args, "--no-browser") < 0; // para pruebas
        root = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app"));
        if (!File.Exists(Path.Combine(root, "index.html")))
        {
            MessageBox.Show("Falta la carpeta «app» junto a TecloLand.exe. Descomprime el archivo entero.", "TecloLand");
            return;
        }
        bool first;
        using (var mutex = new Mutex(true, "TecloLand-" + Port, out first))
        {
            if (!first) { OpenBrowser(); return; } // ya está abierto: solo otra ventana
            try
            {
                listener = new HttpListener();
                listener.Prefixes.Add(Url);
                listener.Start();
            }
            catch (HttpListenerException)
            {
                MessageBox.Show("Otro programa usa el puerto " + Port + ". Ciérralo y vuelve a abrir TecloLand.", "TecloLand");
                return;
            }
            new Thread(Serve) { IsBackground = true }.Start();
            if (browser) OpenBrowser();
            Application.EnableVisualStyles();
            RunTray();
            listener.Close();
        }
    }

    static void Serve()
    {
        while (listener.IsListening)
        {
            try { ThreadPool.QueueUserWorkItem(Handle, listener.GetContext()); }
            catch (HttpListenerException) { return; }
            catch (ObjectDisposedException) { return; }
        }
    }

    static void Handle(object state)
    {
        var ctx = (HttpListenerContext)state;
        var res = ctx.Response;
        try
        {
            string method = ctx.Request.HttpMethod;
            if (method != "GET" && method != "HEAD") { res.StatusCode = 405; return; }
            string path = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath);
            if (path.EndsWith("/")) path += "index.html";
            string file = Path.GetFullPath(Path.Combine(root, path.TrimStart('/').Replace('/', '\\')));
            // Nada fuera de app\ (rutas con ..)
            if (!file.StartsWith(root + "\\", StringComparison.OrdinalIgnoreCase) || !File.Exists(file))
            {
                res.StatusCode = 404;
                return;
            }
            string type;
            res.ContentType = Types.TryGetValue(Path.GetExtension(file), out type) ? type : "application/octet-stream";
            res.Headers["X-Content-Type-Options"] = "nosniff";
            // Los archivos de assets\ llevan huella en el nombre; el resto se revalida (PWA al día)
            res.Headers["Cache-Control"] = path.StartsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache";
            byte[] body = File.ReadAllBytes(file);
            res.ContentLength64 = body.Length;
            if (method == "GET") res.OutputStream.Write(body, 0, body.Length);
        }
        catch (Exception) { try { res.StatusCode = 500; } catch (Exception) { } }
        finally { try { res.Close(); } catch (Exception) { } }
    }

    // Edge en modo aplicación (ventana sin barra de direcciones); si no está, el navegador por defecto.
    static void OpenBrowser()
    {
        string[] bases = {
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
        };
        foreach (string b in bases)
        {
            string edge = Path.Combine(b, @"Microsoft\Edge\Application\msedge.exe");
            if (b.Length > 0 && File.Exists(edge))
            {
                try { Process.Start(edge, "--app=" + Url); return; } catch (Exception) { }
            }
        }
        try { Process.Start(new ProcessStartInfo(Url) { UseShellExecute = true }); }
        catch (Exception) { MessageBox.Show("Abre esta dirección en el navegador: " + Url, "TecloLand"); }
    }

    static void RunTray()
    {
        var menu = new ContextMenuStrip();
        var tray = new NotifyIcon
        {
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath),
            Text = "TecloLand",
            ContextMenuStrip = menu,
            Visible = true
        };
        menu.Items.Add("Abrir TecloLand", null, delegate { OpenBrowser(); });
        menu.Items.Add("Cerrar TecloLand", null, delegate { tray.Visible = false; Application.Exit(); });
        tray.DoubleClick += delegate { OpenBrowser(); };
        tray.ShowBalloonTip(5000, "TecloLand está abierto",
            "Para cerrarlo del todo: clic derecho en este icono y «Cerrar TecloLand».", ToolTipIcon.Info);
        Application.Run();
        tray.Dispose();
    }
}

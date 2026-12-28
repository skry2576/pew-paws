package io.github.skry2576.pewpaws;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

// The Android installer can read one exact file via a temporary URI grant.
public final class UpdateFile extends ContentProvider {
    static final Uri URI = Uri.parse("content://io.github.skry2576.pewpaws.update/Pew-Paws.apk");
    static final String TYPE = "application/vnd.android.package-archive";
    static File apk(Context c) { return new File(c.getCacheDir(), "Pew-Paws.apk"); }
    public boolean onCreate() { return true; }
    public String getType(Uri uri) { return URI.equals(uri) ? TYPE : null; }
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!URI.equals(uri) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(apk(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    public Cursor query(Uri uri, String[] cols, String selection, String[] args, String sort) {
        if (!URI.equals(uri)) return null;
        if (cols==null) cols=new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor result=new MatrixCursor(cols);
        MatrixCursor.RowBuilder row=result.newRow();
        for (String col:cols) {
            if (OpenableColumns.DISPLAY_NAME.equals(col)) row.add("Pew-Paws.apk");
            else if (OpenableColumns.SIZE.equals(col)) row.add(apk(getContext()).length());
            else row.add(null);
        }
        return result;
    }
    public int delete(Uri u,String s,String[] a) {throw new UnsupportedOperationException();}
    public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
}

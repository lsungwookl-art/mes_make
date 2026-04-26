import React, { useState, useEffect } from 'react';
import { standardApi } from '../../api/standards';
import './PdfViewer.css';

interface Props { partNo: string; }

const PdfViewer: React.FC<Props> = ({ partNo }) => {
  const [status, setStatus] = useState<'loading' | 'exists' | 'missing'>('loading');
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const pdfUrl = standardApi.pdfUrl(partNo) + `?t=${Date.now()}`;

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setUploadMsg('');
    standardApi.exists(partNo).then((res) => {
      if (!cancelled) setStatus(res.exists ? 'exists' : 'missing');
    }).catch(() => { if (!cancelled) setStatus('missing'); });
    return () => { cancelled = true; };
  }, [partNo]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.pdf')) { alert('PDF 파일만 업로드할 수 있습니다.'); return; }
    setUploading(true);
    try {
      await standardApi.upload(partNo, file);
      setUploadMsg('✅ 업로드 완료');
      setStatus('exists');
    } catch {
      setUploadMsg('❌ 업로드 실패');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="pdf-viewer">
      <div className="pdf-header">
        <span className="pdf-title">작업표준서</span>
        <span className="pdf-partno">{partNo}</span>
      </div>

      {status === 'loading' && <div className="pdf-state">확인 중...</div>}

      {status === 'exists' && (
        <iframe
          key={partNo}
          src={`${pdfUrl}#toolbar=0`}
          className="pdf-iframe"
          title={`작업표준서 - ${partNo}`}
        />
      )}

      {status === 'missing' && (
        <div className="pdf-upload-area">
          <div className="pdf-upload-icon">📂</div>
          <p className="pdf-upload-msg">등록된 작업표준서가 없습니다</p>
          <label className="pdf-upload-btn">
            {uploading ? '업로드 중...' : 'PDF 업로드'}
            <input type="file" accept=".pdf" onChange={handleUpload} hidden disabled={uploading} />
          </label>
          {uploadMsg && <p className="pdf-upload-result">{uploadMsg}</p>}
        </div>
      )}
    </div>
  );
};

export default PdfViewer;

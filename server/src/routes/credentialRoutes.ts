import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getCredentials,
  createCredential,
  deleteCredential,
} from '../controllers/CredentialController';

const router = Router();

router.use(authenticate);

router.get('/', getCredentials);
router.post('/', createCredential);
router.delete('/:id', deleteCredential);

export default router;
